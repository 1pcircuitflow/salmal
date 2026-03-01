// parse-product Edge Function (배포용 - 독립 실행)
// URL → OG 태그 추출 → Gemini AI 스펙 파싱 → DB 저장

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ===== 공통 Gemini API 유틸 (인라인) =====
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';

async function callGemini(
  systemPrompt: string,
  userMessage: string,
  options?: { maxTokens?: number; temperature?: number }
): Promise<string> {
  const apiKey = Deno.env.get('AI_API_KEY');
  if (!apiKey) throw new Error('AI_API_KEY 환경변수가 설정되지 않았습니다');

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 2048,
        temperature: options?.temperature ?? 0.3,
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API 오류 (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

function parseJsonResponse<T>(text: string): T {
  const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) ||
                    text.match(/\[[\s\S]*\]/) ||
                    text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('JSON 파싱 실패: AI 응답에서 JSON을 찾을 수 없습니다');
  const jsonStr = jsonMatch[1] || jsonMatch[0];
  return JSON.parse(jsonStr);
}
// ===== 공통 Gemini API 유틸 끝 =====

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
  // 플랫폼 접미사 제거: " | 디지털기기 | 당근 중고거래", " - 번개장터" 등
  return rawTitle
    .replace(/\s*\|.*$/, '')       // " | ..." 이후 제거
    .replace(/\s*-\s*번개장터.*$/, '')
    .replace(/\s*-\s*중고나라.*$/, '')
    .trim();
}

function extractPriceFromJsonLd(html: string): number {
  // JSON-LD 구조화 데이터에서 가격 추출 (당근마켓, 번개장터 등 표준)
  const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = jsonLdRegex.exec(html)) !== null) {
    try {
      const data = JSON.parse(match[1]);
      // 단일 객체 또는 @graph 배열 모두 처리
      const items = data['@graph'] || [data];
      for (const item of items) {
        // Product.offers.price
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
        // 직접 price 필드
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

  // 1순위: JSON-LD 구조화 데이터 (가장 정확)
  let price = extractPriceFromJsonLd(html);

  // 2순위: meta 태그의 price 관련 속성
  if (price === 0) {
    const metaPrice = getMetaContent('product:price:amount') ||
      getMetaContent('og:price:amount');
    if (metaPrice) {
      const p = parseFloat(metaPrice);
      if (!isNaN(p) && p > 0) price = Math.round(p);
    }
  }

  // 3순위: description 텍스트에서 추출 (폴백)
  if (price === 0) {
    const priceMatch = description.match(/(\d{1,3}(,\d{3})+|\d{4,})원?/) ||
      html.match(/price[^>]*>[\s]*(\d{1,3}(,\d{3})+|\d{4,})원?/i);
    if (priceMatch) {
      price = parseInt(priceMatch[1].replace(/,/g, ''), 10);
    }
  }

  return { title, description, price, image_url };
}

async function extractSpecsWithAI(title: string, description: string) {
  const systemPrompt = `당신은 중고 제품 분석 전문가입니다.
중고 거래 게시글의 제목과 본문에서 제품의 핵심 사양을 추출합니다.
반드시 JSON 형식으로만 응답하세요.`;

  const userMessage = `다음 중고 거래 게시글에서 제품 정보를 추출해주세요.

제목: ${title}
본문: ${description}

다음 JSON 형식으로 응답해주세요:
{
  "identified_name": "정확한 제품명 (예: ASUS TUF Gaming F15)",
  "identified_brand": "브랜드명",
  "identified_category": "카테고리 (laptop/phone/tablet/camera/audio/etc)",
  "specs": [
    {"icon": "이모지", "key": "사양명", "value": "사양값", "is_positive": true/false}
  ],
  "pros": "핵심 장점 (한 줄)",
  "cons": "핵심 단점 (한 줄)"
}

specs의 icon은 해당 사양에 맞는 이모지를 사용하세요 (⚡CPU, 🧠RAM, 🎮GPU, 💾저장장치, 🖥️화면, 📅사용기간 등).
is_positive는 해당 사양이 가격 대비 좋은지(true) 아쉬운지(false)를 나타냅니다.`;

  try {
    const response = await callGemini(systemPrompt, userMessage);
    return parseJsonResponse<{
      identified_name: string;
      identified_brand: string;
      identified_category: string;
      specs: Array<{ icon: string; key: string; value: string; is_positive: boolean }>;
      pros: string;
      cons: string;
    }>(response);
  } catch (error) {
    console.error('Gemini AI 스펙 추출 실패, 폴백 사용:', error);
    return null;
  }
}

function extractSpecsFallback(description: string) {
  const specs: Array<{ icon: string; key: string; value: string; is_positive: boolean }> = [];

  const patterns = [
    // CPU: i3/i5/i7/i9 (세대번호 있든 없든), 라이젠, M1/M2/M3 등
    { regex: /(?:i[3579][\s-]?\d{0,5}\w*|라이젠\s*\d?\s*\d{4}\w*|ryzen\s*\d?\s*\d{4}\w*|M[1-4]\s*(?:Pro|Max|Ultra)?|snapdragon\s*\d+|A\d{2}\s*(?:Bionic)?)/i, key: 'CPU', icon: '⚡' },
    // RAM: "8GB", "램 16GB", "ram 8gb", "메모리 16gb" 등
    { regex: /(?:(?:램|ram|메모리)\s*)?(\d+)\s*GB(?:\s*(?:DDR[45]\w*|LP?DDR\d\w*))?/i, key: 'RAM', icon: '🧠' },
    // GPU: RTX/GTX/RX, GFORCE/GeForce, 라데온, 내장그래픽/HD그래픽 등
    { regex: /(?:RTX|GTX|RX)\s*\d{3,4}\s*(?:Ti|SUPER|XT)?(?:\s*\d+GB)?|(?:GFORCE|GeForce|지포스)\w*(?:\s*\w+)*|(?:라데온|Radeon)\s*\w+|HD\s*(?:그래픽|Graphics)\w*/i, key: 'GPU', icon: '🎮' },
    // 저장장치: "SSD128GB", "SSD 512GB", "HDD 1TB", "500GB" 등
    { regex: /(?:SSD|HDD|NVMe)\s*(\d+)\s*(?:GB|TB)|(\d+)\s*(?:GB|TB)\s*(?:SSD|HDD|NVMe)/i, key: '저장장치', icon: '💾' },
    // 화면: "15.6인치", "15.6형" 등
    { regex: /(\d+(?:\.\d+)?)\s*(?:인치|형|inch)/i, key: '화면', icon: '🖥️' },
    // 주사율
    { regex: /(\d+)\s*Hz/i, key: '주사율', icon: '📺' },
    // OS: Windows, macOS 등
    { regex: /(?:windows?\s*\d+\s*(?:pro|home)?|macOS|Chrome\s*OS)/i, key: 'OS', icon: '💿' },
    // 사용기간
    { regex: /(?:사용|구매)\s*(?:기간)?\s*(?:약\s*)?(\d+)\s*(?:개월|년|달)/i, key: '사용기간', icon: '📅' },
  ];

  for (const { regex, key, icon } of patterns) {
    const match = description.match(regex);
    if (match) {
      specs.push({ icon, key, value: match[0].trim(), is_positive: true });
    }
  }

  return specs;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();
    if (!url) {
      return new Response(
        JSON.stringify({ error: 'URL은 필수입니다' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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

    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Salmal/1.0)' },
    });
    const html = await response.text();

    const ogData = parseOGTags(html);

    let platform = 'unknown';
    if (/daangn\.com|karrot\.com/i.test(url)) platform = 'daangn';
    else if (/bunjang\.co\.kr/i.test(url)) platform = 'bunjang';
    else if (/joongna\.com/i.test(url)) platform = 'joongna';

    const aiResult = await extractSpecsWithAI(ogData.title, ogData.description);
    const specs = aiResult?.specs || extractSpecsFallback(ogData.description);

    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        user_id: user.id,
        source_url: url,
        source_platform: platform,
        title: ogData.title,
        description: ogData.description,
        price: ogData.price,
        image_url: ogData.image_url,
        identified_name: aiResult?.identified_name || null,
        identified_brand: aiResult?.identified_brand || null,
        identified_category: aiResult?.identified_category || null,
        status: 'parsed',
      })
      .select()
      .single();

    if (productError) throw productError;

    if (specs.length > 0) {
      await supabase.from('product_specs').insert(
        specs.map((spec: any, i: number) => ({
          product_id: product.id,
          icon: spec.icon,
          key: spec.key,
          value: spec.value,
          is_positive: spec.is_positive,
          sort_order: i,
        }))
      );
    }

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
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
