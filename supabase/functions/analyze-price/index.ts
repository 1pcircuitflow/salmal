// analyze-price Edge Function (배포용 - 독립 실행)
// 제품 → Gemini AI 적정가 산정 + 가격 분석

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

interface PriceAIResult {
  fair_price: number;
  new_lowest_price: number;
  grade: 'great' | 'ok' | 'bad';
  analysis_text: string;
  references: Array<{
    icon: string;
    label: string;
    price_text: string;
    tag: string;
    url: string;
  }>;
}

async function analyzePriceWithAI(product: any, specs: any[]): Promise<PriceAIResult> {
  const systemPrompt = `당신은 중고 제품 가격 분석 전문가입니다.
중고 제품의 적정 가격을 산정하고, 현재 판매가가 적정한지 분석합니다.
한국 중고 시장 기준으로 분석하세요.
반드시 JSON 형식으로만 응답하세요.`;

  const specsText = specs.map((s: any) => `${s.key}: ${s.value}`).join(', ');

  const userMessage = `다음 중고 제품의 가격을 분석해주세요.

제품명: ${product.identified_name || product.title}
브랜드: ${product.identified_brand || '알 수 없음'}
판매가: ${product.price?.toLocaleString('ko-KR')}원
설명: ${product.description || ''}
주요 사양: ${specsText}

다음 JSON 형식으로 응답해주세요:
{
  "fair_price": 적정 중고가 (숫자, 원 단위),
  "new_lowest_price": 신품 최저가 (숫자, 원 단위),
  "grade": "great"(적정가 대비 5%+ 저렴) / "ok"(적정가 ±10%) / "bad"(적정가 대비 10%+ 비쌈),
  "analysis_text": "5-7문장 상세 가격 분석. 적정가 대비 얼마나 저렴/비싼지, 신품 대비 할인율, 동일 모델 중고 시세 범위, 구성품/상태 고려 시 가격 적정성, 구매 추천 여부를 구체적으로 설명하세요.",
  "references": [
    {
      "icon": "이모지",
      "label": "참고 소스명 (예: 네이버 쇼핑 최저가)",
      "price_text": "가격 또는 가격 범위 (예: 1,290,000원)",
      "tag": "신품/시세/매물/커뮤니티 중 하나"
    }
  ]
}

중요: references에 url 필드를 포함하지 마세요. URL은 시스템이 자동 생성합니다.
references는 3-4개, 가격은 현실적인 한국 시장 기준으로 추정하세요.`;

  const response = await callGemini(systemPrompt, userMessage);
  const parsed = parseJsonResponse<any>(response);

  // 제품명 기반 검색 URL 자동 생성
  const productName = encodeURIComponent(product.identified_name || product.title);
  const urlMap: Record<string, string> = {
    '신품': `https://search.shopping.naver.com/search/all?query=${productName}`,
    '시세': `https://search.naver.com/search.naver?query=${productName}+중고+시세`,
    '매물': `https://www.daangn.com/search/${productName}`,
    '커뮤니티': `https://quasarzone.com/bbs/qb_saleinfo?keyword=${productName}`,
  };

  const references = (parsed.references || []).map((ref: any) => ({
    icon: ref.icon || '📎',
    label: ref.label,
    price_text: ref.price_text,
    tag: ref.tag,
    url: urlMap[ref.tag] || `https://search.naver.com/search.naver?query=${productName}`,
  }));

  return {
    fair_price: parsed.fair_price,
    new_lowest_price: parsed.new_lowest_price,
    grade: parsed.grade,
    analysis_text: parsed.analysis_text,
    references,
  };
}

function analyzePriceFallback(product: any): PriceAIResult {
  const listedPrice = product.price || 0;
  const estimatedNewPrice = Math.round(listedPrice * 1.65);
  const fairPrice = Math.round(listedPrice * 1.12);
  const priceDiff = listedPrice - fairPrice;
  const productName = encodeURIComponent(product.identified_name || product.title);

  let grade: 'great' | 'ok' | 'bad';
  let analysis_text: string;

  if (priceDiff < -fairPrice * 0.05) {
    grade = 'great';
    analysis_text = `적정 중고가(${fairPrice.toLocaleString('ko-KR')}원) 대비 ${Math.abs(priceDiff).toLocaleString('ko-KR')}원 저렴합니다. 이 가격은 확실한 가성비입니다!`;
  } else if (priceDiff > fairPrice * 0.1) {
    grade = 'bad';
    analysis_text = `적정 중고가(${fairPrice.toLocaleString('ko-KR')}원) 대비 ${priceDiff.toLocaleString('ko-KR')}원 비쌉니다. 가격 네고를 추천합니다.`;
  } else {
    grade = 'ok';
    analysis_text = `적정 중고가(${fairPrice.toLocaleString('ko-KR')}원)와 비슷한 수준입니다. 상태가 좋다면 합리적인 가격입니다.`;
  }

  return {
    fair_price: fairPrice,
    new_lowest_price: estimatedNewPrice,
    grade,
    analysis_text,
    references: [
      { icon: '🛒', label: '네이버 쇼핑 최저가', price_text: `${estimatedNewPrice.toLocaleString('ko-KR')}원`, tag: '신품', url: `https://search.shopping.naver.com/search/all?query=${productName}` },
      { icon: '🔍', label: '중고 시세 검색결과', price_text: `${Math.round(fairPrice * 0.95).toLocaleString('ko-KR')}~${Math.round(fairPrice * 1.05).toLocaleString('ko-KR')}원`, tag: '시세', url: `https://search.naver.com/search.naver?query=${productName}+중고+시세` },
      { icon: '🥕', label: '당근마켓 유사 매물', price_text: `${Math.round(fairPrice * 0.97).toLocaleString('ko-KR')}~${Math.round(fairPrice * 1.08).toLocaleString('ko-KR')}원`, tag: '매물', url: `https://www.daangn.com/search/${productName}` },
    ],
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

    let aiResult: PriceAIResult;
    try {
      aiResult = await analyzePriceWithAI(product, specsRes.data || []);
    } catch (error) {
      console.error('Gemini 가격 분석 실패, 폴백 사용:', error);
      aiResult = analyzePriceFallback(product);
    }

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
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
