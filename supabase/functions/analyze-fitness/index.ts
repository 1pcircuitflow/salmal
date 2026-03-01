// analyze-fitness Edge Function (배포용 - 독립 실행)
// 제품 + 스펙 + 목적 → Gemini AI 적합도 분석 → 대안 추천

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
    estimated_used_price: number;
    reason: string;
  }>;
}

async function analyzeFitnessWithAI(
  product: any,
  specs: any[],
  purposeId: string,
  purposeLabel: string,
): Promise<FitnessAIResult> {
  const systemPrompt = `당신은 중고 제품 적합도 분석 전문가입니다.
사용자가 원하는 목적에 해당 제품이 얼마나 적합한지 분석합니다.
점수는 0-100점, 등급은 great(80+)/ok(50-79)/bad(0-49)입니다.
반드시 JSON 형식으로만 응답하세요.`;

  const specsText = specs.map(s => `${s.icon} ${s.key}: ${s.value}`).join('\n');

  const userMessage = `다음 제품의 "${purposeLabel}" 목적 적합도를 분석해주세요.

제품명: ${product.identified_name || product.title}
가격: ${product.price?.toLocaleString('ko-KR')}원
설명: ${product.description || ''}
사양:
${specsText}

다음 JSON 형식으로 응답해주세요:
{
  "score": 0-100 점수,
  "grade": "great" 또는 "ok" 또는 "bad",
  "title": "한 줄 요약 (예: '게이밍에 딱 맞는 제품이에요!')",
  "analysis_text": "5-7문장 상세 분석. 이 제품이 해당 목적에 왜 적합한지/부적합한지, 어떤 사양이 핵심인지, 실사용 시 어떤 경험을 할 수 있는지, 가격 대비 가치는 어떤지 구체적으로 설명하세요.",
  "pros": ["구체적인 장점 2-4개 (사양 수치와 함께)"],
  "cons": ["구체적인 단점 2-4개 (사양 수치와 함께)"],
  "alternatives": [
    {
      "name": "대안 제품명",
      "emoji": "제품 이모지",
      "fitness_score": 점수,
      "estimated_used_price": 예상 중고가(원),
      "reason": "추천 이유 한 줄"
    }
  ]
}

score가 80 이상이면 alternatives는 빈 배열로 하세요.
score가 80 미만이면 이 목적에 더 적합한 대안 제품을 2-3개 추천하세요.`;

  const response = await callGemini(systemPrompt, userMessage);
  return parseJsonResponse<FitnessAIResult>(response);
}

function analyzeFitnessFallback(
  product: any,
  specs: any[],
  purposeId: string,
  purposeLabel: string,
): FitnessAIResult {
  let score = 70;
  const name = product.identified_name || product.title;
  const price = product.price ? `${product.price.toLocaleString('ko-KR')}원` : '가격 미상';

  const gpuSpec = specs.find(s => /gpu|rtx|gtx|그래픽/i.test(s.key));
  const ramSpec = specs.find(s => /ram|램|메모리/i.test(s.key));
  const cpuSpec = specs.find(s => /cpu|프로세서/i.test(s.key));
  const storageSpec = specs.find(s => /저장|ssd|hdd/i.test(s.key));
  const screenSpec = specs.find(s => /화면|인치|디스플레이/i.test(s.key));

  const hasGpu = !!gpuSpec;
  const ramValue = ramSpec ? parseInt(ramSpec.value) : 0;
  const hasHighRam = ramValue >= 16;

  if (purposeId === 'game' && hasGpu) score = 85;
  else if (purposeId === 'edu' && hasGpu) score = 40;
  else if (purposeId === 'code') score = hasHighRam ? 75 : 60;

  const grade = score >= 80 ? 'great' : score >= 50 ? 'ok' : 'bad';

  const pros: string[] = [];
  const cons: string[] = [];

  if (cpuSpec) pros.push(`${cpuSpec.value} CPU 탑재`);
  if (hasHighRam) pros.push(`RAM ${ramSpec!.value}로 멀티태스킹에 여유`);
  else if (ramSpec) cons.push(`RAM ${ramSpec.value}는 ${purposeLabel}에 다소 부족할 수 있음`);
  if (hasGpu) pros.push(`${gpuSpec!.value} 외장 그래픽 탑재`);
  if (screenSpec) pros.push(`${screenSpec.value} 디스플레이`);
  if (storageSpec && parseInt(storageSpec.value) < 256) cons.push(`${storageSpec.value} 저장공간 부족`);

  const specsDesc = specs.map(s => `${s.key}: ${s.value}`).join(', ');

  const analysis_text = `${name}은(는) ${specsDesc || '사양 정보 미확인'} 사양을 갖추고 있습니다. ` +
    `${purposeLabel} 용도로 ` +
    (grade === 'great'
      ? `매우 적합한 제품입니다. 핵심 사양이 해당 용도의 권장 사양을 충족하며, ${price}이라는 가격도 합리적입니다.`
      : grade === 'ok'
        ? `사용 가능하지만 일부 아쉬운 점이 있습니다. 기본적인 작업에는 무리가 없으나, 고사양 작업 시 성능 한계를 느낄 수 있습니다. ${price} 가격대에서는 적절한 선택이 될 수 있습니다.`
        : `다른 제품을 고려해보시는 것을 권장합니다. 핵심 사양이 해당 용도의 권장 사양에 미치지 못하며, 실사용 시 불편함을 느낄 수 있습니다.`);

  return {
    score,
    grade,
    title: grade === 'great' ? `${purposeLabel}에 딱 맞는 제품이에요!` :
           grade === 'ok' ? `${purposeLabel}으로 사용 가능하지만 아쉬운 점이 있어요` :
           `${purposeLabel}으로는 다른 제품을 추천드려요`,
    analysis_text,
    pros,
    cons,
    alternatives: [],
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
    const specs = specsRes.data || [];
    if (!product) {
      return new Response(
        JSON.stringify({ error: '제품을 찾을 수 없습니다' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await supabase.from('products').update({ status: 'analyzing' }).eq('id', product_id);

    let aiResult: FitnessAIResult;
    try {
      aiResult = await analyzeFitnessWithAI(product, specs, purpose_id, purpose_label || '');
    } catch (error) {
      console.error('Gemini 적합도 분석 실패, 폴백 사용:', error);
      aiResult = analyzeFitnessFallback(product, specs, purpose_id, purpose_label || '');
    }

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
            estimated_used_price: alt.estimated_used_price,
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
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
