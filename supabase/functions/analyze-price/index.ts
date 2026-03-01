// analyze-price Edge Function
// 제품 → Gemini AI 적정가 산정 + 가격 분석 + 외부 시세 연동

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { callGemini, parseJsonResponse } from '../_shared/gemini.ts';
import { validatePriceGrade, clampScore } from '../_shared/validators.ts';
import { searchNaverShopping } from '../_shared/naver-shopping.ts';
import { searchDanawa } from '../_shared/danawa.ts';
import { searchUsedListings, type UsedListingResult } from '../_shared/naver-used-price.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PriceAIResult {
  fair_price: number;
  fair_price_range?: { min: number; max: number };
  new_lowest_price: number;
  grade: 'great' | 'ok' | 'bad';
  analysis_text: string;
  market_data_source?: string;
  references: Array<{
    icon: string;
    label: string;
    price_text: string;
    tag: string;
    url?: string;
  }>;
}

interface MarketData {
  naverLowest: number | null;
  naverAvg: number | null;
  danawaLowest: number | null;
  danawaRange: { min: number; max: number } | null;
  source: string;
}

async function fetchMarketData(productName: string): Promise<MarketData> {
  const result: MarketData = {
    naverLowest: null,
    naverAvg: null,
    danawaLowest: null,
    danawaRange: null,
    source: 'ai_estimate',
  };

  try {
    // 네이버 쇼핑 + 다나와 병렬 조회
    const [naverResult, danawaResult] = await Promise.all([
      searchNaverShopping(productName).catch(e => {
        console.warn('[analyze-price] 네이버 쇼핑 조회 실패:', e?.message);
        return null;
      }),
      searchDanawa(productName).catch(e => {
        console.warn('[analyze-price] 다나와 조회 실패:', e?.message);
        return null;
      }),
    ]);

    if (naverResult) {
      result.naverLowest = naverResult.lowestPrice;
      result.naverAvg = naverResult.avgPrice;
      result.source = 'naver_shopping';
    }

    if (danawaResult) {
      result.danawaLowest = danawaResult.lowestPrice;
      result.danawaRange = danawaResult.priceRange;
      if (!result.naverLowest) {
        result.source = 'danawa';
      } else {
        result.source = 'naver_danawa';
      }
    }
  } catch (e) {
    console.warn('[analyze-price] 시세 데이터 조회 전체 실패:', e);
  }

  return result;
}

async function analyzePriceWithAI(
  product: any,
  specs: any[],
  marketData: MarketData,
  usedListings: UsedListingResult,
  fitnessContext?: any,
): Promise<PriceAIResult> {
  const specsText = specs.map((s: any) => `${s.key}: ${s.value}`).join(', ');
  const productName = product.identified_name || product.title;
  const listedPrice = product.price || 0;

  // 가격 0원 여부에 따라 프롬프트 분기
  const isNoPriceProduct = listedPrice === 0;

  // 시세 데이터 프롬프트 구성
  let marketDataPrompt = '';
  if (marketData.naverLowest || marketData.danawaLowest) {
    marketDataPrompt = '\n\n--- 실제 시세 데이터 (신뢰도 높음) ---\n';
    if (marketData.naverLowest) {
      marketDataPrompt += `네이버 쇼핑 최저가 (신품): ${marketData.naverLowest.toLocaleString('ko-KR')}원\n`;
    }
    if (marketData.naverAvg) {
      marketDataPrompt += `네이버 쇼핑 평균가 (신품): ${marketData.naverAvg.toLocaleString('ko-KR')}원\n`;
    }
    if (marketData.danawaLowest) {
      marketDataPrompt += `다나와 최저가 (신품): ${marketData.danawaLowest.toLocaleString('ko-KR')}원\n`;
    }
    if (marketData.danawaRange) {
      marketDataPrompt += `다나와 가격 범위: ${marketData.danawaRange.min.toLocaleString('ko-KR')}~${marketData.danawaRange.max.toLocaleString('ko-KR')}원\n`;
    }
    marketDataPrompt += '위 신품 시세 데이터를 적정가 산정의 기준으로 활용하세요.\n';
  }

  // 중고 매물 시세 프롬프트
  if (usedListings.prices.length > 0) {
    marketDataPrompt += '\n--- 네이버 카페/블로그 중고 매물 시세 (실거래 참고) ---\n';
    marketDataPrompt += `검색어: "${usedListings.searchQuery}"\n`;
    marketDataPrompt += `발견된 중고 매물 가격: ${usedListings.prices.map(p => p.toLocaleString('ko-KR') + '원').join(', ')}\n`;
    if (usedListings.medianPrice) {
      marketDataPrompt += `중고 매물 중앙값: ${usedListings.medianPrice.toLocaleString('ko-KR')}원\n`;
    }
    marketDataPrompt += `매물 수: ${usedListings.prices.length}건\n`;
    marketDataPrompt += '위 실제 중고 매물 가격을 적정 중고가 산정의 핵심 근거로 사용하세요.\n';
    marketDataPrompt += '이 제품의 상태(사용기간, 풀박스 여부, 워런티 등)를 고려해서 중고 시세 대비 ±조정하세요.\n';
  } else {
    marketDataPrompt += '\n--- 중고 매물 시세 ---\n';
    marketDataPrompt += `네이버 카페/블로그에서 "${usedListings.searchQuery}"로 검색했으나 중고 매물을 찾지 못했습니다.\n`;
    marketDataPrompt += '중고 매물을 찾지 못한 이유를 분석 텍스트에 포함하세요 (신제품, 희소 모델, 인기 없는 제품 등).\n';
    if (marketData.naverLowest) {
      marketDataPrompt += `신품 최저가 ${marketData.naverLowest.toLocaleString('ko-KR')}원 기반으로 제품 상태를 고려한 감가율을 적용하여 적정가를 산정하세요.\n`;
    } else {
      marketDataPrompt += '신품 시세도 확인되지 않아 정확한 적정가 산정이 어렵습니다. 분석 텍스트에 이 한계를 명시하세요.\n';
    }
  }

  // 적합도 분석 결과 컨텍스트
  let fitnessPrompt = '';
  if (fitnessContext) {
    fitnessPrompt = `\n\n--- 적합도 분석 결과 ---\n`;
    fitnessPrompt += `목적: ${fitnessContext.purpose_label}\n`;
    fitnessPrompt += `적합도 점수: ${fitnessContext.score}/100 (${fitnessContext.grade})\n`;
    fitnessPrompt += `분석: ${fitnessContext.analysis_text?.slice(0, 200) || ''}\n`;
  }

  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  const systemPrompt = `당신은 한국 중고 시장 가격 분석 전문가입니다.
오늘 날짜: ${today}

역할: 중고 제품의 적정가를 산정하고, 현재 판매가와 비교 분석합니다.
전자제품, 가구, 자전거, 캠핑용품, 의류 등 모든 종류의 중고 제품을 다룹니다.

핵심 원칙:
1. 실제 시세 데이터가 제공되면 반드시 그것을 기반으로 적정가를 산정한다.
2. 시세 데이터가 없으면 제품 종류에 맞는 감가 패턴을 적용하되, 추정치임을 명시한다.
   - 전자제품: 연 20-30% 감가 (기술 발전에 따른 가치 하락)
   - 가구: 연 15-25% 감가 (브랜드/소재에 따라 차이)
   - 자전거/스포츠: 연 15-20% 감가 (상태 의존)
   - 의류/패션: 연 30-50% 감가 (트렌드 영향)
   - 캠핑용품: 연 10-20% 감가 (내구성 높음)
3. 가격은 원 단위 정수로, 만원 단위로 반올림하여 제시한다.

반드시 JSON 형식으로만 응답하세요.`;

  const priceDisplay = isNoPriceProduct
    ? '가격 미표시 (판매자가 가격을 공개하지 않은 제품입니다)'
    : `${listedPrice.toLocaleString('ko-KR')}원`;

  const categoryText = product.identified_category || '미분류';

  const userMessage = `다음 중고 제품의 가격을 분석해주세요.

제품명: ${productName}
브랜드: ${product.identified_brand || '알 수 없음'}
카테고리: ${categoryText}
판매가: ${priceDisplay}
설명: ${product.description || ''}
주요 사양/특성: ${specsText}${marketDataPrompt}${fitnessPrompt}

다음 JSON 형식으로 응답해주세요:
{
  "fair_price": 적정 중고가 (숫자, 원 단위, 만원 단위 반올림),
  "fair_price_range": {"min": 최소 적정가, "max": 최대 적정가},
  "analysis_text": "아래 3섹션 구조로 작성",
  "references": [
    {
      "icon": "이모지",
      "label": "참고 소스명",
      "price_text": "가격 또는 가격 범위",
      "tag": "신품/시세/매물/커뮤니티 중 하나"
    }
  ]
}

analysis_text 필수 구조 (3섹션):
[적정가 산정 근거]
이 제품의 적정 중고가를 OO만원으로 산정한 근거... (시세 데이터 활용 시 출처 명시, 없으면 감가율 기반 추정임을 명시)

[판매가 평가]
현재 판매가 ${isNoPriceProduct ? '미표시' : priceDisplay}는 적정가 대비... ${isNoPriceProduct ? '(가격 미표시이므로 적정 제안가 범위를 안내)' : ''}

[구매 조언]
이 가격에 구매한다면... (구체적인 조언 1-2문장)

references 규칙:
- 반드시 신품/시세/매물/커뮤니티 4가지 tag 중에서만 사용
- url 필드 포함하지 마세요 (시스템이 자동 생성)
- 3-4개 추천, 가격은 현실적인 한국 시장 기준
${isNoPriceProduct ? '\n가격 미표시 제품이므로 적정가 범위를 알려주세요.' : ''}`;

  const response = await callGemini(systemPrompt, userMessage);
  const parsed = parseJsonResponse<any>(response);

  // 제품명 기반 검색 URL 자동 생성
  const encodedName = encodeURIComponent(productName);
  const urlMap: Record<string, string> = {
    '신품': `https://search.shopping.naver.com/search/all?query=${encodedName}`,
    '시세': `https://search.naver.com/search.naver?query=${encodedName}+중고+시세`,
    '매물': `https://www.daangn.com/search/${encodedName}`,
    '커뮤니티': `https://quasarzone.com/bbs/qb_saleinfo?keyword=${encodedName}`,
  };

  const references = (parsed.references || []).map((ref: any) => ({
    icon: ref.icon || '📎',
    label: ref.label,
    price_text: ref.price_text,
    tag: ref.tag,
    url: urlMap[ref.tag] || `https://search.naver.com/search.naver?query=${encodedName}`,
  }));

  // new_lowest_price: AI 응답 대신 실데이터만 사용
  let newLowestPrice = 0;
  if (marketData.naverLowest) {
    newLowestPrice = marketData.naverLowest;
  } else if (marketData.danawaLowest) {
    newLowestPrice = marketData.danawaLowest;
  }

  // fair_price_range 중앙값으로 fair_price 보정
  let fairPrice = parsed.fair_price || 0;
  if (parsed.fair_price_range?.min && parsed.fair_price_range?.max) {
    fairPrice = Math.round((parsed.fair_price_range.min + parsed.fair_price_range.max) / 2);
  }

  // grade 재계산 (AI grade 무시)
  const grade = isNoPriceProduct ? 'ok' : validatePriceGrade(listedPrice, fairPrice);

  // 시세 데이터 출처 표시
  let marketDataSource = 'ai_estimate';
  if (marketData.naverLowest && marketData.danawaLowest) marketDataSource = 'naver_danawa';
  else if (marketData.naverLowest) marketDataSource = 'naver_shopping';
  else if (marketData.danawaLowest) marketDataSource = 'danawa';

  return {
    fair_price: fairPrice,
    fair_price_range: parsed.fair_price_range || undefined,
    new_lowest_price: newLowestPrice,
    grade,
    analysis_text: parsed.analysis_text,
    market_data_source: marketDataSource,
    references,
  };
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { product_id } = await req.json();
    if (!product_id) {
      return new Response(
        JSON.stringify({ error: 'product_id는 필수입니다' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const [productRes, specsRes] = await Promise.all([
      supabase.from('products').select('*').eq('id', product_id).single(),
      supabase.from('product_specs').select('*').eq('product_id', product_id).order('sort_order'),
    ]);

    const product = productRes.data;
    if (!product) {
      return new Response(
        JSON.stringify({ error: '제품을 찾을 수 없습니다' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 컨텍스트 체인: 적합도 분석 결과 조회
    let fitnessContext = null;
    try {
      const { data: fitnessData } = await supabase
        .from('fitness_analyses')
        .select('purpose_label, score, grade, analysis_text')
        .eq('product_id', product_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      fitnessContext = fitnessData;
    } catch {
      // 적합도 분석 결과 없으면 무시
    }

    // 외부 시세 데이터 조회 (신품 + 중고 병렬)
    const productName = product.identified_name || product.title;
    const [marketData, usedListings] = await Promise.all([
      fetchMarketData(productName),
      searchUsedListings(productName, undefined), // newLowestPrice는 아직 모르므로 undefined
    ]);

    // 신품가 확인 후 중고 매물 재필터링
    const newLowest = marketData.naverLowest || marketData.danawaLowest || 0;
    if (newLowest > 0 && usedListings.prices.length > 0) {
      // 신품가 기준으로 이상치 재필터링
      const refiltered = usedListings.prices.filter(p => p < newLowest * 0.95 && p > newLowest * 0.2);
      usedListings.prices = refiltered;
      usedListings.listings = usedListings.listings.filter(l => refiltered.includes(l.price));
      if (refiltered.length >= 2) {
        const sorted = [...refiltered].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        usedListings.medianPrice = sorted.length % 2 !== 0 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
      } else {
        usedListings.medianPrice = null;
      }
    }

    console.log(`[analyze-price] 신품: 네이버 ${marketData.naverLowest}, 다나와 ${marketData.danawaLowest} | 중고: ${usedListings.prices.length}건, 중앙값 ${usedListings.medianPrice}`);

    const aiResult = await analyzePriceWithAI(product, specsRes.data || [], marketData, usedListings, fitnessContext);

    const { data: priceAnalysis, error: priceError } = await supabase
      .from('price_analyses')
      .insert({
        product_id,
        listed_price: product.price,
        fair_price: aiResult.fair_price,
        new_lowest_price: aiResult.new_lowest_price,
        price_grade: aiResult.grade,
        price_difference: product.price - aiResult.fair_price,
        analysis_text: aiResult.analysis_text,
        raw_ai_response: aiResult,
      })
      .select()
      .single();

    if (priceError) throw priceError;

    let references: any[] = [];
    if (aiResult.references.length > 0) {
      const { data: refs, error: refsError } = await supabase
        .from('price_references')
        .insert(
          aiResult.references.map((ref, i) => ({
            price_analysis_id: priceAnalysis.id,
            icon: ref.icon,
            label: ref.label,
            price_text: ref.price_text,
            tag: ref.tag,
            url: ref.url || null,
            sort_order: i,
          }))
        )
        .select();

      if (refsError) throw refsError;
      references = refs || [];
    }

    await supabase.from('products').update({ status: 'complete' }).eq('id', product_id);

    return new Response(
      JSON.stringify({ priceAnalysis, references }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[analyze-price] ERROR:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
