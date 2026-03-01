// analyze-fitness Edge Function
// 제품 + 스펙 + 목적 → Gemini AI 적합도 분석 → 대안 추천

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { callGemini, parseJsonResponse } from '../_shared/gemini.ts';
import { validateFitnessGrade, clampScore } from '../_shared/validators.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FitnessAIResult {
  score: number;
  grade: 'great' | 'ok' | 'bad';
  title: string;
  analysis_text: string;
  pros: string[];
  cons: string[];
  alternatives: Array<{
    name: string;
    emoji: string;
    fitness_score: number;
    estimated_used_price: number | null;
    reason: string;
  }>;
}

async function analyzeFitnessWithAI(
  product: any,
  specs: any[],
  purposeId: string,
  purposeLabel: string,
): Promise<FitnessAIResult> {
  const today = new Date().toISOString().split('T')[0];

  const systemPrompt = `당신은 중고 제품 목적별 적합도 분석 전문가입니다.
오늘 날짜: ${today}

분석 프로세스:
1단계: 사용자가 선택한 목적에 필요한 핵심 조건들을 먼저 정의한다.
2단계: 해당 제품의 특성을 핵심 조건 관점에서 하나씩 평가한다.
3단계: 종합적으로 이 목적에 얼마나 적합한지 점수를 산정한다.

핵심 원칙:
1. 목적마다 핵심 조건이 다르다. 예를 들어:
   - "고사양 게임용" 노트북이면 GPU, VRAM, 주사율이 핵심
   - "주말 라이딩용" 자전거면 프레임 소재, 변속단수, 무게가 핵심
   - "백패킹용" 텐트면 무게, 수용인원, 방수성능이 핵심
   - "사무용" 의자면 인체공학 디자인, 소재, 쿠션이 핵심
2. 장점과 단점은 반드시 해당 목적과의 연관성을 설명한다. 단순 특성 나열 금지.
3. 점수는 0-100. 핵심 조건의 충족 정도에 비례한다.
4. 대안 제품은 실제 존재하는 모델만 추천한다.

반드시 JSON 형식으로만 응답하세요.`;

  const specsText = specs.map(s => `${s.icon} ${s.key}: ${s.value}`).join('\n');

  // 가격 0원 처리
  const priceText = product.price > 0
    ? `${product.price.toLocaleString('ko-KR')}원`
    : '가격 정보 없음 (판매자가 가격을 표시하지 않았습니다)';

  const userMessage = `다음 제품의 "${purposeLabel}" 목적 적합도를 분석해주세요.

제품명: ${product.identified_name || product.title}
카테고리: ${product.identified_category || '미분류'}
가격: ${priceText}
설명: ${product.description || ''}
사양/특성:
${specsText}

다음 JSON 형식으로 응답해주세요:
{
  "score": 0-100 점수,
  "title": "한 줄 요약 (예: '게이밍에 딱 맞는 제품이에요!')",
  "analysis_text": "아래 4섹션 구조로 작성",
  "pros": ["이 목적 관점에서의 장점 2-4개 (목적과의 연결 필수)"],
  "cons": ["이 목적 관점에서의 단점 2-4개 (목적과의 연결 필수)"],
  "alternatives": [
    {
      "name": "대안 제품명 (실제 존재하는 모델)",
      "emoji": "제품 이모지",
      "fitness_score": 점수,
      "reason": "추천 이유 한 줄"
    }
  ]
}

analysis_text 필수 구조 (4섹션):
[이 목적에 중요한 것]
${purposeLabel}에 가장 중요한 조건은 OO, OO, OO입니다. (2-3문장)

[이 제품의 강점]
이 목적 관점에서 이 제품은... (2-3문장, 핵심 조건과 연결하여)

[이 제품의 약점]
반면... (해당 없으면 '특별한 약점 없음')

[종합 판단]
${purposeLabel} 목적으로 이 제품은... (1-2문장)

pros/cons 작성 규칙:
- "RAM 16GB" (X) → "RAM 16GB로 ${purposeLabel} 시 멀티태스킹에 여유" (O)
- "무게 2.3kg" (X) → "무게 2.3kg으로 매일 들고 다니기엔 무거움" (O)
- 단순 특성 나열 금지. 반드시 이 목적과의 연관성을 설명할 것.

score 산정 기준:
- 85-100: 핵심 조건 대부분 충족, 이 목적에 매우 적합
- 70-84: 핵심 조건 상당수 충족, 약간의 아쉬움
- 50-69: 핵심 조건 일부만 충족, 사용은 가능하나 제한적
- 30-49: 핵심 조건 미충족이 많음, 다른 제품 권장
- 0-29: 이 목적에 부적합

score가 80 이상이면 alternatives는 빈 배열로 하세요.
score가 80 미만이면 이 목적에 더 적합한 대안 제품을 실제 존재하는 제품으로 2-3개 추천하세요.`;

  const response = await callGemini(systemPrompt, userMessage);
  const parsed = parseJsonResponse<FitnessAIResult>(response);

  // AI grade 무시, score 기반 재계산
  const score = clampScore(parsed.score);
  const grade = validateFitnessGrade(score);

  return {
    ...parsed,
    score,
    grade,
    alternatives: (parsed.alternatives || []).map(alt => ({
      ...alt,
      fitness_score: clampScore(alt.fitness_score),
      estimated_used_price: null,
    })),
  };
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { product_id, purpose_id, purpose_label } = await req.json();

    if (!product_id || !purpose_id) {
      return new Response(
        JSON.stringify({ error: 'product_id와 purpose_id는 필수입니다' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('[analyze-fitness] 1. DB 조회 시작 - product_id:', product_id);
    const [productRes, specsRes] = await Promise.all([
      supabase.from('products').select('*').eq('id', product_id).single(),
      supabase.from('product_specs').select('*').eq('product_id', product_id).order('sort_order'),
    ]);

    const product = productRes.data;
    const specs = specsRes.data || [];
    console.log('[analyze-fitness] 2. DB 조회 완료 - product:', !!product, 'specs:', specs.length);
    if (!product) {
      return new Response(
        JSON.stringify({ error: `제품을 찾을 수 없습니다 (id: ${product_id}, dbError: ${productRes.error?.message})` }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await supabase.from('products').update({ status: 'analyzing' }).eq('id', product_id);

    console.log('[analyze-fitness] 3. AI 분석 시작 - purpose:', purpose_label);
    const aiResult = await analyzeFitnessWithAI(product, specs, purpose_id, purpose_label || '');
    console.log('[analyze-fitness] 4. AI 분석 완료 - score:', aiResult.score, 'grade:', aiResult.grade);

    const { data: fitness, error: fitnessError } = await supabase
      .from('fitness_analyses')
      .insert({
        product_id,
        purpose_id,
        purpose_label: purpose_label || purpose_id,
        score: aiResult.score,
        grade: aiResult.grade,
        title: aiResult.title,
        analysis_text: aiResult.analysis_text,
        pros: aiResult.pros,
        cons: aiResult.cons,
        raw_ai_response: aiResult,
      })
      .select()
      .single();

    console.log('[analyze-fitness] 5. DB 저장 완료 - fitness:', !!fitness, 'error:', fitnessError?.message);
    if (fitnessError) throw fitnessError;

    let alternatives: any[] = [];
    if (aiResult.alternatives.length > 0) {
      const { data: alts, error: altsError } = await supabase
        .from('alternatives')
        .insert(
          aiResult.alternatives.map((alt, i) => ({
            fitness_analysis_id: fitness.id,
            name: alt.name,
            emoji: alt.emoji,
            fitness_score: alt.fitness_score,
            estimated_used_price: alt.estimated_used_price ?? 0,
            reason: alt.reason,
            sort_order: i,
          }))
        )
        .select();

      if (altsError) throw altsError;
      alternatives = alts || [];
    }

    return new Response(
      JSON.stringify({ fitness, alternatives }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('[analyze-fitness] ERROR:', error.message, error.stack?.slice(0, 300));
    // 200으로 반환하여 프론트에서 실제 에러 메시지를 읽을 수 있게 함
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
