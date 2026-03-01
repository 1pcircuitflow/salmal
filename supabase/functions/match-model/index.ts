// match-model Edge Function
// 추출된 사양 기반으로 AI가 후보 모델 3개를 매칭

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ===== Gemini API 유틸 (인라인) =====
const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';

async function callGemini(
  systemPrompt: string,
  userMessage: string,
  options?: { maxTokens?: number; temperature?: number },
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
  const jsonMatch =
    text.match(/```json\s*([\s\S]*?)\s*```/) ||
    text.match(/\[[\s\S]*\]/) ||
    text.match(/\{[\s\S]*\}/);
  if (!jsonMatch)
    throw new Error('JSON 파싱 실패: AI 응답에서 JSON을 찾을 수 없습니다');
  const jsonStr = jsonMatch[1] || jsonMatch[0];
  return JSON.parse(jsonStr);
}
// ===== Gemini API 유틸 끝 =====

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

    // 제품 정보 조회
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', product_id)
      .single();

    if (productError || !product) {
      throw new Error('제품을 찾을 수 없습니다');
    }

    // 사양 조회
    const { data: specs } = await supabase
      .from('product_specs')
      .select('*')
      .eq('product_id', product_id)
      .order('sort_order');

    const specsText =
      specs?.map((s: any) => `${s.key}: ${s.value}`).join('\n') ||
      '사양 정보 없음';

    const systemPrompt = `당신은 전자제품 모델 식별 전문가입니다.
중고 거래 게시글의 제목, 본문, 추출된 사양 정보를 분석하여 가장 가능성 높은 정확한 제품 모델 3개를 추천합니다.
반드시 JSON 형식으로만 응답하세요.`;

    const userMessage = `다음 중고 제품의 사양을 분석하여 가장 가능성 높은 정확한 모델 3개를 추천해주세요.

제목: ${product.title}
본문: ${product.description || '없음'}
AI 추정 제품명: ${product.identified_name || '없음'}
브랜드: ${product.identified_brand || '없음'}
카테고리: ${product.identified_category || '없음'}
추출된 사양:
${specsText}

다음 JSON 형식으로 응답해주세요:
{
  "candidates": [
    {
      "name": "정확한 모델명 (예: ASUS TUF Gaming F15 FX507ZC-HN002)",
      "matchRate": 92,
      "matchReason": "사양이 일치하는 근거 설명 (2-3문장)",
      "keySummary": "핵심 사양 한줄 요약 (예: i5-12500H / RTX 3050 / 16GB / 512GB)",
      "newLowestPrice": 1150000
    }
  ]
}

규칙:
- candidates는 정확히 3개
- matchRate는 0~100 사이 정수 (사양 일치율)
- matchRate 높은 순으로 정렬
- newLowestPrice는 해당 모델의 신품 최저가 (원 단위, 모르면 null)
- matchReason은 구체적으로 어떤 사양이 일치하는지 설명`;

    try {
      const aiResponse = await callGemini(systemPrompt, userMessage);
      console.log('[match-model] raw AI response:', aiResponse?.slice(0, 500));
      const result = parseJsonResponse<Record<string, any>>(aiResponse);
      console.log('[match-model] parsed keys:', Object.keys(result));

      // AI가 candidates 키 또는 배열 자체를 반환할 수 있음
      const rawCandidates = result.candidates || result.models || (Array.isArray(result) ? result : []);
      if (!Array.isArray(rawCandidates) || rawCandidates.length === 0) {
        throw new Error('AI 응답에 candidates 배열이 없습니다: ' + JSON.stringify(Object.keys(result)));
      }

      // 3개로 제한 + matchRate 내림차순 정렬
      const candidates = rawCandidates
        .map((c: any) => ({
          name: c.name || c.modelName || '알 수 없는 모델',
          matchRate: c.matchRate || c.match_rate || c.confidence || 0,
          matchReason: c.matchReason || c.match_reason || c.reason || '',
          keySummary: c.keySummary || c.key_summary || c.summary || '',
          newLowestPrice: c.newLowestPrice ?? c.new_lowest_price ?? c.price ?? null,
        }))
        .sort((a: any, b: any) => b.matchRate - a.matchRate)
        .slice(0, 3);

      return new Response(JSON.stringify({ candidates }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } catch (aiError: any) {
      console.error('AI 모델 매칭 실패:', aiError?.message || aiError);
      return new Response(
        JSON.stringify({
          candidates: [],
          fallbackMessage:
            '모델을 자동으로 식별하지 못했습니다. 사양 기반으로 분석을 진행합니다.',
          debugError: aiError?.message || String(aiError),
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
