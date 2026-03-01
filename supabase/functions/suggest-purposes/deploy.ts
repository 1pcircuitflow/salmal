// suggest-purposes Edge Function (배포용 - 독립 실행)
// 제품 카테고리 기반 목적 추천 (캐싱 + AI 폴백)

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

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

const PURPOSE_TEMPLATES: Record<string, Array<{ id: string; icon: string; label: string; desc: string }>> = {
  laptop: [
    { id: 'edu', icon: '📚', label: '교육용', desc: '문서작업, 온라인 강의' },
    { id: 'game', icon: '🎮', label: '고사양 게임용', desc: 'AAA 타이틀, 스팀 게임' },
    { id: 'code', icon: '💻', label: '코딩용', desc: '개발환경, IDE, 빌드' },
    { id: 'video', icon: '🎬', label: '영상편집용', desc: '프리미어, 다빈치' },
    { id: 'office', icon: '💼', label: '사무용', desc: '문서, 이메일, 화상회의' },
  ],
  phone: [
    { id: 'daily', icon: '📱', label: '일상용', desc: 'SNS, 메신저, 웹서핑' },
    { id: 'camera', icon: '📷', label: '카메라용', desc: '사진, 영상 촬영' },
    { id: 'game', icon: '🎮', label: '게임용', desc: '모바일 게임' },
    { id: 'work', icon: '💼', label: '업무용', desc: '이메일, 문서, 일정관리' },
  ],
  tablet: [
    { id: 'draw', icon: '🎨', label: '그림용', desc: '드로잉, 일러스트' },
    { id: 'media', icon: '📺', label: '미디어용', desc: '넷플릭스, 유튜브' },
    { id: 'note', icon: '📝', label: '필기용', desc: '수업 필기, 노트' },
    { id: 'edu', icon: '📚', label: '학습용', desc: '인강, 전자책' },
  ],
  camera: [
    { id: 'hobby', icon: '📸', label: '취미 촬영', desc: '여행, 일상 기록' },
    { id: 'pro', icon: '🎥', label: '전문 촬영', desc: '상업 촬영, 작품' },
    { id: 'vlog', icon: '🎬', label: '브이로그', desc: '유튜브, 영상 콘텐츠' },
  ],
  audio: [
    { id: 'music', icon: '🎵', label: '음악 감상', desc: '하이파이, 무손실 음원' },
    { id: 'gaming', icon: '🎮', label: '게이밍', desc: '게임 사운드, 마이크' },
    { id: 'commute', icon: '🚇', label: '출퇴근용', desc: '이동 중 착용, 노이즈캔슬링' },
  ],
  default: [
    { id: 'daily', icon: '🏠', label: '일상용', desc: '매일 사용하는 용도' },
    { id: 'hobby', icon: '🎯', label: '취미용', desc: '취미 활동' },
    { id: 'work', icon: '💼', label: '업무용', desc: '업무, 생산성' },
  ],
};

function classifyCategory(category: string): string {
  const normalized = (category || '').toLowerCase();
  if (/노트북|laptop|컴퓨터|pc|데스크탑/i.test(normalized)) return 'laptop';
  if (/폰|phone|스마트폰|핸드폰|아이폰|갤럭시/i.test(normalized)) return 'phone';
  if (/태블릿|tablet|아이패드|ipad|갤럭시탭/i.test(normalized)) return 'tablet';
  if (/카메라|camera|미러리스|dslr/i.test(normalized)) return 'camera';
  if (/이어폰|헤드폰|earphone|headphone|이어버드|airpod/i.test(normalized)) return 'audio';
  return 'default';
}

async function suggestPurposesWithAI(productName: string, category: string) {
  const systemPrompt = `당신은 제품 카테고리 전문가입니다.
주어진 제품에 대해 사용자가 고를 수 있는 구매 목적 4-5개를 추천합니다.
반드시 JSON 형식으로만 응답하세요.`;

  const userMessage = `"${productName}" (카테고리: ${category})에 대한 구매 목적 옵션을 추천해주세요.

JSON 배열로 응답해주세요:
[
  {"id": "영문ID", "icon": "이모지", "label": "목적명", "desc": "간단 설명"}
]

4-5개 정도 추천하세요. 일반적이고 현실적인 목적으로요.`;

  const response = await callGemini(systemPrompt, userMessage, { maxTokens: 1024 });
  return parseJsonResponse<Array<{ id: string; icon: string; label: string; desc: string }>>(response);
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { category, product_name } = await req.json();
    const matchedCategory = classifyCategory(category || '');

    let purposes = PURPOSE_TEMPLATES[matchedCategory] || PURPOSE_TEMPLATES.default;

    if (matchedCategory === 'default' && product_name) {
      try {
        const aiPurposes = await suggestPurposesWithAI(product_name, category || '기타');
        if (aiPurposes && aiPurposes.length > 0) {
          purposes = aiPurposes;
        }
      } catch (error) {
        console.error('AI 목적 추천 실패, 기본 템플릿 사용:', error);
      }
    }

    const allPurposes = [
      ...purposes,
      { id: 'other', icon: '✏️', label: '기타', desc: '직접 입력' },
    ];

    return new Response(
      JSON.stringify({ purposes: allPurposes }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
