// 공통 Gemini API 호출 유틸리티
// thinking 제어 + 타임아웃 (30초) + 429/5xx 재시도 (최대 2회, 지수 백오프)

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

const RETRY_STATUS_CODES = [429, 500, 502, 503, 504];
const MAX_RETRIES = 2;
const TIMEOUT_MS = 30_000;

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function callGemini(
  systemPrompt: string,
  userMessage: string,
  options?: {
    maxTokens?: number;
    temperature?: number;
    jsonMode?: boolean; // true면 JSON만 출력하도록 강제
    thinkingBudget?: number; // thinking 토큰 예산 (0=비활성화, 기본값 0, match-model은 2048 권장)
  }
): Promise<string> {
  const apiKey = Deno.env.get('AI_API_KEY');
  if (!apiKey) {
    throw new Error('AI_API_KEY 환경변수가 설정되지 않았습니다');
  }

  const budget = options?.thinkingBudget ?? 0;
  const generationConfig: Record<string, any> = {
    maxOutputTokens: options?.maxTokens || 8192,
    temperature: options?.temperature ?? 0.3,
    // thinking 제어: 0=비활성화(빠름), >0=추론 활성화(정확도 향상)
    thinkingConfig: { thinkingBudget: budget },
  };
  // JSON 모드: AI가 반드시 유효한 JSON만 출력하도록 강제
  if (options?.jsonMode !== false) {
    generationConfig.responseMimeType = 'application/json';
  }

  const url = `${GEMINI_API_URL}?key=${apiKey}`;
  const body = JSON.stringify({
    system_instruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userMessage }],
      },
    ],
    generationConfig,
  });

  const fetchOptions: RequestInit = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const timeout = budget > 0 ? 60_000 : TIMEOUT_MS; // thinking 켜면 60초, 꺼면 30초
      const response = await fetchWithTimeout(url, fetchOptions, timeout);

      if (response.ok) {
        const data = await response.json();
        const parts = data.candidates?.[0]?.content?.parts || [];
        // thinking 비활성화(thinkingBudget:0)이므로 thought 파트 없음, 마지막 파트 사용
        const responseParts = parts.filter((p: any) => !p.thought);
        const text = (responseParts.length > 0 ? responseParts[responseParts.length - 1] : parts[parts.length - 1])?.text || '';
        const finishReason = data.candidates?.[0]?.finishReason;
        if (finishReason && finishReason !== 'STOP') {
          console.warn(`[Gemini] finishReason: ${finishReason}, parts: ${parts.length}`);
        }
        return text;
      }

      // 재시도 가능한 상태 코드인지 확인
      if (RETRY_STATUS_CODES.includes(response.status) && attempt < MAX_RETRIES) {
        const errorBody = await response.text();
        console.warn(`[Gemini] ${response.status} 오류, ${attempt + 1}회 재시도 중... : ${errorBody.slice(0, 200)}`);
        await sleep(1000 * Math.pow(2, attempt)); // 1초, 2초 대기
        continue;
      }

      const errorBody = await response.text();
      throw new Error(`Gemini API 오류 (${response.status}): ${errorBody}`);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        lastError = new Error(`Gemini API 타임아웃 (${TIMEOUT_MS}ms)`);
        if (attempt < MAX_RETRIES) {
          console.warn(`[Gemini] 타임아웃, ${attempt + 1}회 재시도 중...`);
          await sleep(1000 * Math.pow(2, attempt));
          continue;
        }
      } else {
        lastError = error;
        if (attempt < MAX_RETRIES && !error.message?.includes('Gemini API 오류')) {
          console.warn(`[Gemini] 네트워크 오류, ${attempt + 1}회 재시도 중...`);
          await sleep(1000 * Math.pow(2, attempt));
          continue;
        }
      }
      throw lastError || error;
    }
  }

  throw lastError || new Error('Gemini API 호출 실패');
}

// JSON 응답 파싱 헬퍼
export function parseJsonResponse<T>(text: string): T {
  // 1차: 직접 파싱 시도 (responseMimeType: "application/json" 일 때 순수 JSON)
  try {
    return JSON.parse(text);
  } catch (_) {
    // 직접 파싱 실패 → regex 추출 시도
  }

  // 2차: ```json ... ``` 블록이나 JSON 객체/배열 추출
  const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) ||
                    text.match(/\[[\s\S]*\]/) ||
                    text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`JSON 파싱 실패: ${text.slice(0, 200)}`);
  }
  const jsonStr = jsonMatch[1] || jsonMatch[0];
  try {
    return JSON.parse(jsonStr);
  } catch (e: any) {
    throw new Error(`JSON 파싱 실패: ${e.message} | 원본: ${text.slice(0, 300)}`);
  }
}
