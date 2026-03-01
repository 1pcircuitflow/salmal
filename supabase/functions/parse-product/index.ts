// parse-product Edge Function
// URL → OG 태그 추출 + HTML 본문 파싱 → Gemini AI 스펙 파싱 → DB 저장

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { callGemini, parseJsonResponse } from '../_shared/gemini.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OGData {
  title: string;
  description: string;
  price: number;
  image_url: string | null;
}

function cleanTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\s*\|.*$/, '')
    .replace(/\s*-\s*번개장터.*$/, '')
    .replace(/\s*-\s*중고나라.*$/, '')
    .trim();
}

function sanitizeJsonString(str: string): string {
  // 비표준 유니코드 이스케이프 및 제어 문자 제거
  return str
    .replace(/\\u(?![0-9a-fA-F]{4})[^\s"\\]*/g, '') // 잘못된 \uXXXX 패턴 제거
    .replace(/[\x00-\x1F\x7F]/g, ' '); // 제어 문자 → 공백
}

// DB 삽입 전 텍스트 정제: null 바이트, 제어 문자, lone surrogate 제거
function sanitizeForDb(text: string | null | undefined): string | null {
  if (!text) return text === '' ? '' : null;
  return text
    .replace(/\u0000/g, '')                          // null 바이트 제거
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // 제어 문자 제거 (\n\r\t 유지)
    .replace(/[\uD800-\uDFFF]/g, '')                 // lone surrogate 제거
    .replace(/\\u[0-9a-fA-F]{0,3}(?![0-9a-fA-F])/g, ''); // 불완전한 \uXXX 이스케이프 제거
}

function extractPriceFromJsonLd(html: string): number {
  const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = jsonLdRegex.exec(html)) !== null) {
    try {
      const sanitized = sanitizeJsonString(match[1]);
      const data = JSON.parse(sanitized);
      const items = data['@graph'] || [data];
      for (const item of items) {
        const offers = item.offers || item.Offers;
        if (offers) {
          const offerList = Array.isArray(offers) ? offers : [offers];
          for (const offer of offerList) {
            if (offer.price != null) {
              const p = parseFloat(String(offer.price));
              if (!isNaN(p) && p > 0) return Math.round(p);
            }
          }
        }
        if (item.price != null) {
          const p = parseFloat(String(item.price));
          if (!isNaN(p) && p > 0) return Math.round(p);
        }
      }
    } catch {
      // JSON 파싱 실패 시 다음 블록으로
    }
  }
  return 0;
}

function parseOGTags(html: string): OGData {
  const getMetaContent = (property: string): string => {
    const regex = new RegExp(`<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*?)["']`, 'i');
    const altRegex = new RegExp(`<meta[^>]*content=["']([^"']*?)["'][^>]*property=["']${property}["']`, 'i');
    return regex.exec(html)?.[1] || altRegex.exec(html)?.[1] || '';
  };

  const rawTitle = getMetaContent('og:title') ||
    (/<title[^>]*>(.*?)<\/title>/i.exec(html)?.[1] || '').trim();
  const title = cleanTitle(rawTitle);

  const description = getMetaContent('og:description') ||
    getMetaContent('description') || '';

  const image_url = getMetaContent('og:image') || null;

  let price = extractPriceFromJsonLd(html);

  if (price === 0) {
    const metaPrice = getMetaContent('product:price:amount') ||
      getMetaContent('og:price:amount');
    if (metaPrice) {
      const p = parseFloat(metaPrice);
      if (!isNaN(p) && p > 0) price = Math.round(p);
    }
  }

  if (price === 0) {
    const priceMatch = description.match(/(\d{1,3}(,\d{3})+|\d{4,})원?/) ||
      html.match(/price[^>]*>[\s]*(\d{1,3}(,\d{3})+|\d{4,})원?/i);
    if (priceMatch) {
      price = parseInt(priceMatch[1].replace(/,/g, ''), 10);
    }
  }

  return { title, description, price, image_url };
}

// HTML 태그 → 텍스트 변환 헬퍼
function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// HTML 본문에서 게시글 텍스트 추출 (당근마켓/번개장터/중고나라 대응)
function extractBodyText(html: string): string {
  // 1. script, style, noscript 태그 제거
  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '');

  // 2. 당근마켓 (Remix 기반): <main id="main-content"> 내 <p> 태그에서 게시글 본문 추출
  const mainMatch = /<main[^>]*id="main-content"[^>]*>([\s\S]*?)<\/main>/i.exec(cleaned);
  if (mainMatch) {
    const mainHtml = mainMatch[1]
      // 다른 사용자 매물, 추천 매물 섹션 제거
      .replace(/<div[^>]*data-gtm="buy_sell_detail_user_article"[\s\S]*$/i, '')
      .replace(/<div[^>]*data-gtm="buy_sell_detail_recommended_article"[\s\S]*$/i, '');

    // <p> 태그만 매칭 (<path>, <picture> 등 제외: <p 뒤에 공백 또는 > 필수)
    const pTags = mainHtml.match(/<p[\s>][^>]*>([\s\S]*?)<\/p>/gi) || [];
    let bestText = '';
    for (const pTag of pTags) {
      const text = htmlToText(pTag);
      // 실제 설명문: 50자 이상 + 한글 포함 + 가장 긴 텍스트
      if (text.length > 50 && /[가-힣]/.test(text) && text.length > bestText.length) {
        bestText = text;
      }
    }
    if (bestText.length > 50) return bestText.slice(0, 3000);
  }

  // 3. 레거시 당근마켓 / 번개장터 / 중고나라 패턴
  const platformPatterns = [
    // 당근 레거시
    /<article[^>]*class="[^"]*article-description[^"]*"[^>]*>([\s\S]*?)<\/article>/i,
    /<div[^>]*id="article-description"[^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*data-testid="article-description"[^>]*>([\s\S]*?)<\/div>/i,
    // 번개장터
    /<div[^>]*class="[^"]*product[_-]?desc[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*class="[^"]*description[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    // 중고나라
    /<div[^>]*class="[^"]*detail[_-]?content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  ];

  for (const pattern of platformPatterns) {
    const match = pattern.exec(cleaned);
    if (match && match[1]) {
      const text = htmlToText(match[1]);
      if (text.length > 20) return text.slice(0, 3000);
    }
  }

  // 4. 최종 폴백: body에서 noise 제거 후 텍스트 추출
  const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(cleaned);
  if (bodyMatch) {
    const bodyText = htmlToText(
      bodyMatch[1]
        .replace(/<header[\s\S]*?<\/header>/gi, '')
        .replace(/<footer[\s\S]*?<\/footer>/gi, '')
        .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    );
    return bodyText.slice(0, 3000);
  }

  return '';
}

async function extractSpecsWithAI(title: string, description: string, bodyText: string) {
  const fullText = bodyText
    ? `${description}\n\n--- 게시글 본문 ---\n${bodyText}`
    : description;

  const systemPrompt = `당신은 중고 제품 사양 추출 전문가입니다.

역할: 중고 거래 게시글에서 제품의 카테고리를 파악하고, 해당 제품의 핵심 특성과 사양을 정확하게 추출합니다.
전자제품뿐 아니라 가구, 자전거, 캠핑용품, 의류, 주방용품, 스포츠용품 등 모든 종류의 중고 제품을 다룹니다.

핵심 원칙:
1. 제목과 본문에 적힌 사양은 **빠짐없이** 추출한다. (예: "32gb 램"→RAM: 32GB, "스냅드래곤x"→CPU: Snapdragon X, "899g"→무게: 899g)
2. 게시글에 **없는 정보는 절대 추가하지 않는다.** 추측이나 일반 지식으로 보완 금지.
3. identified_name은 게시글에서 직접 확인 가능한 범위까지만 특정한다.
4. is_positive는 해당 제품 카테고리의 맥락에서 판단한다.

주의사항:
- 모델명/시리즈명을 사양으로 혼동하지 마세요 (예: 모델명에 포함된 숫자나 문자를 CPU/크기 등으로 착각 금지)
- 게시글에 없는 정보를 추측하지 마세요 (예: "고급스럽다"→"원목 소재" 추론 금지, "가볍다"→무게 숫자 추측 금지)

반드시 JSON 형식으로만 응답하세요.`;

  const userMessage = `다음 중고 거래 게시글에서 제품 정보를 추출해주세요.

제목: ${title}
본문: ${fullText}

다음 JSON 형식으로 응답:
{
  "identified_name": "게시글에서 확인 가능한 제품명",
  "identified_brand": "브랜드명 (없으면 null)",
  "identified_category": "카테고리 (아래 목록 참고)",
  "specs": [
    {"icon": "이모지", "key": "특성명", "value": "값(가능하면 수치+단위)", "is_positive": true/false}
  ]
}

카테고리 목록 (이 중 가장 적합한 것 선택, 없으면 가장 가까운 것):
laptop, desktop, phone, tablet, camera, audio, smartwatch, console,
furniture, bicycle, camping, clothing, kitchen, sports, baby, beauty, book, etc

추출 가이드 (카테고리에 맞게 핵심 특성을 추출하세요):
- 전자기기: CPU/AP, RAM, 저장장치, 화면, 배터리, 카메라 등 하드웨어 사양
- 가구: 소재(원목/MDF/패브릭), 크기(cm), 색상, 브랜드, 상태, 구매시기
- 자전거: 프레임소재, 휠사이즈(인치), 변속단수, 브레이크타입, 구동계 등급
- 캠핑용품: 수용인원, 소재, 무게(kg), 접었을때 크기, 방수성능, 시즌
- 의류/패션: 소재, 사이즈, 색상, 시즌, 착용횟수, 구매처
- 주방용품: 소재(스테인리스/도자기/실리콘), 용량(L/ml), 호환성, 크기
- 스포츠용품: 종류, 사이즈, 소재, 무게, 사용횟수, 등급(초급/중급/상급)
- 유아용품: 대상연령, 안전인증, 소재, 크기, 상태
- 위 목록에 없는 카테고리라도 해당 제품에서 구매자가 가장 궁금할 핵심 특성을 추출하세요.

아이콘 가이드:
⚡ CPU/AP  🧠 RAM  🎮 GPU  💾 저장장치  🖥️ 화면  📺 주사율
📷 카메라  🔋 배터리  💧 방수  📅 사용기간  📦 구성품  🎧 오디오
🔌 충전/연결  ⚙️ OS  📐 크기/무게  🎯 센서/기능  🔊 드라이버
🪑 소재  🎨 색상  👕 사이즈  🏷️ 브랜드  ⭐ 상태/등급  🔧 구동계
🏕️ 수용인원  🌡️ 시즌  👶 대상연령  🛡️ 안전인증

is_positive 판단:
- true: 해당 카테고리에서 가치를 높이는 특성 (예: 원목 소재, 경량, 고급 브랜드, 사용감 적음)
- false: 해당 카테고리에서 가치를 낮추는 특성 (예: 찍힘 있음, 부품 누락, 구형)
- 판단 불가 시 true

게시글에 없는 정보는 절대 추가하지 마세요.`;

  const response = await callGemini(systemPrompt, userMessage, {
    maxTokens: 4096,
    jsonMode: false,
  });
  console.log('[parse-product] AI response length:', response?.length, 'preview:', response?.slice(0, 300));
  const parsed = parseJsonResponse<{
    identified_name: string;
    identified_brand: string;
    identified_category: string;
    specs: Array<{ icon: string; key: string; value: string; is_positive: boolean }>;
  }>(response);
  console.log('[parse-product] parsed specs count:', parsed?.specs?.length);
  return parsed;
}

// AI 추출 결과 후처리: 카테고리에 맞지 않는 사양 필터링
function validateSpecs(
  specs: Array<{ icon: string; key: string; value: string; is_positive: boolean }>,
  category: string
): Array<{ icon: string; key: string; value: string; is_positive: boolean }> {
  const electronicsCategories = ['laptop', 'desktop', 'phone', 'tablet', 'camera', 'audio', 'smartwatch', 'console', 'monitor'];
  const furnitureCategories = ['furniture'];

  const isElectronics = electronicsCategories.includes(category);
  const isFurniture = furnitureCategories.includes(category);

  // 전자제품에서 제거할 사양 키워드 (가구/생활용품 전용)
  const furnitureOnlyValues = /^(원목|MDF|패브릭|도자기|대리석|합판|멜라민|라탄|오크|월넛|자작나무)$/i;
  // 가구에서 제거할 사양 키워드 (전자제품 전용)
  const electronicsOnlyKeys = /^(CPU|GPU|RAM|AP|프로세서|저장장치|SSD|HDD|주사율|OS|배터리용량|코덱|ANC)$/i;

  return specs.filter(spec => {
    // 전자제품인데 소재가 가구 전용 값이면 제거
    if (isElectronics && spec.key === '소재' && furnitureOnlyValues.test(spec.value.trim())) {
      console.log(`[validate] 제거: ${spec.key}=${spec.value} (전자제품에 부적합)`);
      return false;
    }
    // 가구인데 전자제품 전용 사양이면 제거
    if (isFurniture && electronicsOnlyKeys.test(spec.key.trim())) {
      console.log(`[validate] 제거: ${spec.key}=${spec.value} (가구에 부적합)`);
      return false;
    }
    return true;
  });
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let step = 'init';
  try {
    // STEP 1: 요청 파싱
    step = 'req.json';
    const { url } = await req.json();
    if (!url) {
      return new Response(
        JSON.stringify({ error: 'URL은 필수입니다' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // STEP 2: Supabase 인증
    step = 'auth';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get('Authorization')!;
    const { data: { user } } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    if (!user) {
      return new Response(
        JSON.stringify({ error: '인증이 필요합니다' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // STEP 3: HTML 가져오기
    step = 'fetch-html';
    const fetchController = new AbortController();
    const fetchTimer = setTimeout(() => fetchController.abort(), 15_000);
    let html: string;
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Salmal/1.0)' },
        signal: fetchController.signal,
      });
      const buf = await response.arrayBuffer();
      html = new TextDecoder('utf-8', { fatal: false }).decode(buf);
    } finally {
      clearTimeout(fetchTimer);
    }

    // STEP 4: OG 태그 파싱
    step = 'og-parse';
    const ogData = parseOGTags(html);

    // STEP 5: 본문 텍스트 추출
    step = 'body-extract';
    const bodyText = extractBodyText(html);

    let platform = 'unknown';
    if (/daangn\.com|karrot\.com/i.test(url)) platform = 'daangn';
    else if (/bunjang\.co\.kr/i.test(url)) platform = 'bunjang';
    else if (/joongna\.com/i.test(url)) platform = 'joongna';

    // STEP 6: AI 사양 추출 + 후처리 검증
    step = 'ai-extract';
    console.log('[parse-product] title:', ogData.title);
    console.log('[parse-product] bodyText length:', bodyText.length, 'preview:', bodyText.slice(0, 200));
    const aiResult = await extractSpecsWithAI(ogData.title, ogData.description, bodyText);

    if (!aiResult.specs || aiResult.specs.length === 0) {
      throw new Error('AI가 사양을 추출하지 못했습니다. 다시 시도해주세요.');
    }

    const category = aiResult.identified_category || 'etc';
    const specs = validateSpecs(aiResult.specs, category);

    // STEP 7: DB 저장 (products) - 텍스트 필드 정제
    step = 'db-insert-product';
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        user_id: user.id,
        source_url: url,
        source_platform: platform,
        title: sanitizeForDb(ogData.title) || '',
        description: sanitizeForDb(ogData.description) || '',
        price: ogData.price,
        image_url: ogData.image_url,
        identified_name: sanitizeForDb(aiResult?.identified_name),
        identified_brand: sanitizeForDb(aiResult?.identified_brand),
        identified_category: category !== 'etc' ? category : null,
        status: 'parsed',
      })
      .select()
      .single();

    if (productError) throw productError;

    // STEP 8: DB 저장 (specs) - 텍스트 필드 정제
    step = 'db-insert-specs';
    if (specs.length > 0) {
      await supabase.from('product_specs').insert(
        specs.map((spec: any, i: number) => ({
          product_id: product.id,
          icon: sanitizeForDb(spec.icon) || '',
          key: sanitizeForDb(spec.key) || '',
          value: sanitizeForDb(spec.value) || '',
          is_positive: spec.is_positive,
          sort_order: i,
        }))
      );
    }

    // STEP 9: 저장된 specs 조회
    step = 'db-select-specs';
    const { data: savedSpecs } = await supabase
      .from('product_specs')
      .select('*')
      .eq('product_id', product.id)
      .order('sort_order');

    return new Response(
      JSON.stringify({ product, specs: savedSpecs || [] }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    const errMsg = String(error?.message || 'Unknown error').slice(0, 200);
    console.error(`[parse-product] FAIL at [${step}]:`, errMsg);
    return new Response(
      JSON.stringify({ error: `[${step}] ${errMsg}` }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
