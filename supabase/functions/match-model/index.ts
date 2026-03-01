// match-model Edge Function
// 추출된 사양 기반으로 AI가 후보 모델 3개를 매칭

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { callGemini, parseJsonResponse } from '../_shared/gemini.ts';
import { clampScore, validateModelName } from '../_shared/validators.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { product_id } = await req.json();
    if (!product_id) {
      return new Response(
        JSON.stringify({ error: 'product_id는 필수입니다' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', product_id)
      .single();

    if (productError || !product) {
      throw new Error('제품을 찾을 수 없습니다');
    }

    const { data: specs } = await supabase
      .from('product_specs')
      .select('*')
      .eq('product_id', product_id)
      .order('sort_order');

    const specsText =
      specs?.map((s: any) => `${s.key}: ${s.value}`).join('\n') ||
      '사양 정보 없음';

    const today = new Date().toISOString().split('T')[0];

    const systemPrompt = `당신은 제품 모델 식별 전문가입니다.
오늘 날짜: ${today}

역할: 중고 거래 게시글의 정보를 분석하여 정확한 제품 모델을 식별합니다.
전자제품, 가구, 자전거, 캠핑용품, 의류 등 모든 종류의 제품을 다룹니다.

핵심 원칙:
1. **판매자가 제목/본문에 명시한 모델명이 최우선이다.** 판매자는 자기 제품을 가장 잘 안다. 제목에 모델명이 적혀있으면 반드시 1순위 후보에 포함한다.
2. 당신이 해당 모델을 모르더라도, 판매자가 명시한 모델명 + 사양 조합이 일관적이면 그대로 후보에 올린다. (신제품이라 학습 데이터에 없을 수 있음)
3. 2~3순위는 사양이 유사한 다른 모델을 추천한다.
4. matchRate는 게시글 정보와의 구체적 일치 항목 수에 기반한다.

반드시 JSON 형식으로만 응답하세요.`;

    const userMessage = `다음 중고 제품의 정보를 분석하여 가장 가능성 높은 정확한 모델 3개를 추천해주세요.

제목: ${product.title}
본문: ${product.description || '없음'}
AI 추정 제품명: ${product.identified_name || '없음'}
브랜드: ${product.identified_brand || '없음'}
카테고리: ${product.identified_category || '없음'}
추출된 사양/특성:
${specsText}

다음 JSON 형식으로 응답해주세요:
{
  "candidates": [
    {
      "name": "정확한 모델명 (제조사 공식 명칭)",
      "matchRate": 92,
      "matchReason": "일치: OO, OO, OO / 불일치 또는 미확인: OO",
      "keySummary": "핵심 특성 한줄 요약"
    }
  ]
}

matchRate 산정 기준:
- 90-100: 정확한 모델/SKU까지 특정 가능 (브랜드+시리즈+세부사양 모두 일치)
- 75-89: 시리즈/라인업까지 특정 가능 (세부 SKU 불확실)
- 60-74: 같은 브랜드의 유사 제품 (일부 사양만 일치)
- 60 미만: 포함하지 마세요

규칙:
- candidates는 최대 3개 (60점 이상만)
- matchRate 높은 순으로 정렬
- matchReason에 일치 항목과 불일치/미확인 항목을 각각 명시
- **중요**: 제목이나 본문에 구체적인 모델명이 적혀있으면 (예: "Zenbook A14", "갤럭시 S24", "다이슨 V15" 등) 반드시 1순위 후보로 포함하세요. 판매자가 직접 적은 모델명을 무시하지 마세요.`;

    // match-model은 thinking 활성화 (정확한 모델 식별에 추론 필요)
    const rawAiResponse = await callGemini(systemPrompt, userMessage, {
      thinkingBudget: 2048,
    });
    console.log('[match-model] raw AI response:', rawAiResponse?.slice(0, 500));
    const result = parseJsonResponse<Record<string, any>>(rawAiResponse);

    const rawCandidates = result.candidates || result.models || (Array.isArray(result) ? result : []);
    if (!Array.isArray(rawCandidates) || rawCandidates.length === 0) {
      throw new Error('AI 모델 매칭 실패: candidates 배열이 없습니다');
    }

    const candidates = rawCandidates
      .map((c: any) => ({
        name: c.name || c.modelName || '알 수 없는 모델',
        matchRate: clampScore(c.matchRate || c.match_rate || c.confidence || 0),
        matchReason: c.matchReason || c.match_reason || c.reason || '',
        keySummary: c.keySummary || c.key_summary || c.summary || '',
        newLowestPrice: null,
      }))
      .filter((c: any) => validateModelName(c.name, product.identified_brand))
      .filter((c: any) => c.matchRate >= 60)
      .sort((a: any, b: any) => b.matchRate - a.matchRate)
      .slice(0, 3);

    if (candidates.length === 0) {
      throw new Error('AI 모델 매칭 실패: 60점 이상 후보가 없습니다');
    }

    return new Response(JSON.stringify({ candidates }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
