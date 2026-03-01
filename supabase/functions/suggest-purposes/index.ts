// suggest-purposes Edge Function
// 제품명 + 카테고리 → AI 일반 목적 생성 (사양 무관, 폴백 없음)

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { callGemini, parseJsonResponse } from '../_shared/gemini.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function suggestPurposesWithAI(
  productName: string,
  category: string,
) {
  const systemPrompt = `당신은 중고 제품 구매 목적 추천 전문가입니다.

역할: 제품명과 카테고리를 보고, 이 종류의 제품을 구매하는 일반적이고 현실적인 목적을 추천합니다.
전자제품, 가구, 자전거, 캠핑용품, 의류, 모니터, 주방용품 등 모든 종류의 제품을 다룹니다.

원칙:
1. 사양이 아닌 제품 종류(카테고리)에 맞는 일반적인 구매 목적을 추천한다.
2. 예시: 노트북→코딩용/게임용/사무용/영상편집용, 자전거→출퇴근용/주말라이딩/운동용, 모니터→게이밍/사무용/영상편집용
3. 현실적이고 구체적인 목적만 추천한다.
4. 적합도 분석의 기준이 되므로, 사양으로 평가 가능한 목적이어야 한다.

반드시 JSON 형식으로만 응답하세요.`;

  const userMessage = `"${productName}" (카테고리: ${category})

이 종류의 제품을 구매하는 일반적인 목적 4~5개를 추천해주세요.

JSON 배열로 응답:
[
  {"id": "영문ID", "icon": "이모지", "label": "목적명", "desc": "10자 이내 설명"}
]

규칙:
- 4-5개 추천
- 이 카테고리 제품의 일반적인 용도 (사양 무관)
- label은 간결하고 명확하게 (예: "코딩용", "게임용", "사무용", "영상편집용")
- desc는 10자 이내
- id는 영문 snake_case
- "기타" 항목은 절대 생성하지 마세요 (시스템이 자동 추가합니다)
- id에 "other"를 사용하지 마세요`;

  const response = await callGemini(systemPrompt, userMessage, { maxTokens: 1024 });
  return parseJsonResponse<Array<{ id: string; icon: string; label: string; desc: string }>>(response);
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { category, product_name } = await req.json();

    if (!product_name) {
      return new Response(
        JSON.stringify({ error: 'product_name은 필수입니다' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiPurposes = await suggestPurposesWithAI(
      product_name,
      category || '기타',
    );

    if (!aiPurposes || aiPurposes.length === 0) {
      throw new Error('AI가 목적을 생성하지 못했습니다');
    }

    // AI가 "기타" 항목을 생성한 경우 필터링 (서버에서 직접 추가하므로)
    const filtered = aiPurposes.filter((p: any) =>
      p.id !== 'other' && !/기타/.test(p.label)
    );

    const allPurposes = [
      ...filtered,
      { id: 'other', icon: '✏️', label: '기타', desc: '직접 입력' },
    ];

    return new Response(
      JSON.stringify({ purposes: allPurposes }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('suggest-purposes 실패:', error);
    return new Response(
      JSON.stringify({ error: error.message || '목적 추천에 실패했습니다' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
