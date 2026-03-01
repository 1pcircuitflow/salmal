# Salmal (살말) - 중고 거래 AI 분석 앱

## 프로젝트 개요
- 중고 거래 게시글 공유 → AI 사양 파싱 → 모델 매칭 → 적합도/가격 분석
- React Native 0.84.1 bare (no Expo), TypeScript
- Supabase backend (Postgres + Edge Functions + Auth)
- AI: Gemini API (`gemini-3-flash-preview`) + 폴백 휴리스틱

## 필수 작업 규칙 (반드시 준수)
- **언어/말투**: 모든 답변을 한국어 반말로 할 것. 코딩 초보자도 이해하기 쉽고 공부할 수 있도록 설명할 것.
- **질문과 작업 구분**: 사용자가 질문하면 절대 바로 코드 수정하지 말 것. 반드시 대답만 → 제안 → 승인 후 진행할 것
- **작업방식**: 더 좋은 방안이 있으면 반드시 3가지 이상 선택지를 제안하고, 추천안 1개를 포함할 것, 작업 난이도, 로직꼬임 위험도도 포함할 것.
- **빌드/싱크**: 코드 수정 후 바로 `npm run build && npx cap sync`까지 진행할 것 (중간에 확인 받지 말 것)
- **커밋**: 중요한 작업이 끝날때에만 물어볼것. 사소한 작업은 절대 물어보지 말것.
- **CLAUDE.md 자동 업데이트**: 파일 생성/삭제, 아키텍처 변경 시 CLAUDE.md도 함께 업데이트할 것
- **진행상업 업데이트**: 작업을 하면서 진행되는 과정들은 CLAUDE.MD에 업데이트 하면서 세션이 바뀌어도 다음 단계로 이어질 수 있도록 할 것.
- **Bash command**: Bash command는 물어보지 말고 항상 자동으로 진행할 것.

## 핵심 기술 스택
- React Navigation 7, Zustand 5, React Query 5, Reanimated 3
- Supabase Edge Functions: Deno 런타임 (tsconfig에서 제외)
- 폰트: Pretendard 5종 (Regular/Medium/SemiBold/Bold/ExtraBold)
- 환경변수: react-native-config (.env)

## 분석 플로우 (11단계)
```
share → parsing → specResult → specMatching → modelSelect
→ collectionPicker → purpose → fitnessLoading → fitness
→ priceLoading → finalResult
```

### 플로우 상세
1. **share**: 공유 인텐트로 URL 수신
2. **parsing**: parse-product Edge Function (OG 태그 + AI 사양 추출)
3. **specResult**: 추출된 사양 2열 그리드 + 원문 표시
4. **specMatching**: match-model Edge Function 호출 (로딩)
5. **modelSelect**: AI 후보 모델 3개 카드 → 사용자 선택
6. **collectionPicker**: 컬렉션 선택/생성
7. **purpose**: 구매 목적 선택
8. **fitnessLoading**: analyze-fitness Edge Function 호출
9. **fitness**: 적합도 결과 표시
10. **priceLoading**: analyze-price Edge Function 호출
11. **finalResult**: 종합 결과 (가격비교 + 적합도 + 참고소스)

## 프로젝트 구조

### 프론트엔드
```
src/
├── lib/types.ts          # FlowStep, ModelCandidate, 모든 타입 정의
├── lib/supabase.ts       # Supabase 클라이언트
├── stores/flowStore.ts   # Zustand 스토어 (플로우 전체 상태)
├── hooks/
│   ├── useAnalysisFlow.ts  # 플로우 오케스트레이션 (API 호출 + 상태 전환)
│   ├── useCollection.ts
│   ├── useProduct.ts
│   └── useShareReceiver.ts
├── screens/
│   ├── AnalysisFlowScreen.tsx  # 메인 플로우 화면 (11단계 렌더링)
│   └── ...
├── components/
│   ├── flow/               # 플로우 단계별 컴포넌트
│   │   ├── SpecMatchResult.tsx  # 사양 추출 완료 + AI 매칭 버튼
│   │   ├── ModelSelect.tsx      # 후보 모델 3개 선택
│   │   ├── FinalResult.tsx      # 종합 결과
│   │   └── ...
│   └── ui/                 # 공통 UI 컴포넌트
│       ├── PhaseProgress.tsx    # 상단 진행 바 (파싱/목적분석/가격분석)
│       └── ...
└── theme/                  # 디자인 토큰 (colors, typography)
```

### Edge Functions (Supabase)
```
supabase/functions/
├── _shared/claude.ts       # 공통 Gemini API 유틸 (callClaude 함수명 유지)
├── _shared/gemini.ts       # 공통 Gemini API 유틸 (대체)
├── parse-product/          # URL → OG 태그 → AI 사양 추출 → DB 저장
├── match-model/            # 사양 기반 AI 모델 매칭 (후보 3개)
├── suggest-purposes/       # 카테고리 기반 구매 목적 추천
├── analyze-fitness/        # 목적별 적합도 분석 (점수/장단점/대안)
└── analyze-price/          # 가격 분석 (적정가/시세/참고소스)
```

## 중요 규칙

### AI 모델
- **현재 모델**: `gemini-3-flash-preview` (모든 Edge Function 동일)
- `gemini-2.0-flash`는 deprecated (2026년 6월 종료), 절대 사용 금지
- 모델 변경 시 모든 Edge Function + _shared/ 파일 일괄 변경 필요

### Edge Function 배포
- Supabase Project Ref: `uoofrbpelocosaopthtc`
- 배포: `npx supabase functions deploy <name> --no-verify-jwt`
- 모든 함수는 `--no-verify-jwt`로 배포 (인증은 함수 내부에서 처리)
- 배포 전 `npx supabase link --project-ref uoofrbpelocosaopthtc` 필요

### 가격 참고 소스 URL
- AI가 URL을 생성하면 hallucination(가짜 URL) 발생
- 반드시 코드에서 제품명 기반 검색 URL을 생성할 것
- 패턴: `https://search.shopping.naver.com/search/all?query={제품명}`

### 디바이스 테스트
- 실 디바이스: Samsung SM-S916N (Galaxy S23 Ultra)
- adb 경로: `C:/Users/123/AppData/Local/Android/Sdk/platform-tools/adb.exe`
- USB 연결 시 `adb reverse tcp:8081 tcp:8081` 필요 (자주 끊김)
- Metro: 포트 8081

### 목 데이터
- `useAnalysisFlow.ts`의 `USE_MOCK_DATA = true`로 전환 가능
- 모든 단계에 목 데이터 포함 (MOCK_PRODUCT, MOCK_SPECS, MOCK_MODEL_CANDIDATES 등)

## PhaseProgress 단계 구분
- 파싱 phase: indices 0-4 (share ~ modelSelect) → purple
- 목적분석 phase: indices 5-8 (collectionPicker ~ fitness) → yellow
- 가격분석 phase: indices 9-10 (priceLoading ~ finalResult) → green

## 빌드 & 배포
```bash
# Android 빌드
cd android && ./gradlew assembleDebug

# APK 설치
adb install -r android/app/build/outputs/apk/debug/app-debug.apk

# Edge Function 전체 배포
npx supabase functions deploy parse-product --no-verify-jwt
npx supabase functions deploy match-model --no-verify-jwt
npx supabase functions deploy suggest-purposes --no-verify-jwt
npx supabase functions deploy analyze-fitness --no-verify-jwt
npx supabase functions deploy analyze-price --no-verify-jwt
```

## 필수 환경변수/시크릿
- `.env`: SUPABASE_URL, SUPABASE_ANON_KEY
- Supabase Secrets: AI_API_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL
