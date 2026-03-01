# Salmal (살말) - 중고 거래 AI 분석 앱

## 프로젝트 개요
- 중고 거래 게시글 공유 → AI 사양 파싱 → 모델 매칭 → 적합도/가격 분석
- React Native 0.84.1 bare (no Expo), TypeScript
- Supabase backend (Postgres + Edge Functions + Auth)
- AI: Gemini API (`gemini-2.5-flash`), 폴백 없음 (AI 실패 시 에러 표시)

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
├── _shared/
│   ├── gemini.ts             # 공통 Gemini API 유틸 (타임아웃 30/60초, 429/5xx 재시도 최대 2회, thinking 제어)
│   ├── validators.ts         # 공통 검증 유틸 (grade 재계산, score 클램핑, 모델명 검증)
│   ├── naver-shopping.ts     # 네이버 쇼핑 API 연동 (신품 최저가/평균가)
│   ├── naver-used-price.ts   # 네이버 카페/블로그 중고 매물 검색 + 가격 추출
│   └── danawa.ts             # 다나와 크롤링 연동 (graceful degradation)
├── parse-product/            # URL → OG 태그 + HTML 본문 파싱 → AI 사양 추출 → DB 저장
├── match-model/              # 사양 기반 AI 모델 매칭 (후보 3개) + 모델명 검증
├── suggest-purposes/         # 제품명+카테고리 → AI 동적 구매 목적 생성
├── analyze-fitness/          # 목적별 적합도 분석 (score 기반 grade 재계산)
└── analyze-price/            # 가격 분석 (외부 시세 연동 + 가격 0원 처리 + 컨텍스트 체인)
```

## 중요 규칙

### AI 모델
- **현재 모델**: `gemini-2.5-flash` (모든 Edge Function 동일)
- `gemini-2.0-flash`는 deprecated (2026년 6월 종료), 절대 사용 금지
- 모델 변경 시 `_shared/gemini.ts`만 변경하면 됨 (인라인 코드 제거 완료)
- **thinking 제어**: `callGemini()`의 `thinkingBudget` 옵션으로 함수별 제어
  - 기본값 0 (thinking 비활성화, 빠름): parse-product, suggest-purposes, analyze-fitness, analyze-price
  - 2048 (thinking 활성화, 정확도 향상): match-model (정확한 모델 식별에 추론 필요)
  - thinking 활성화 시 타임아웃 자동 60초, 비활성화 시 30초

### AI 파이프라인 아키텍처
- **공통 유틸**: 모든 Edge Function이 `_shared/gemini.ts`에서 `callGemini()`, `parseJsonResponse()` import
- **JSON 모드**: `callGemini()`에 `responseMimeType: "application/json"` 기본 적용 (parse-product만 `jsonMode: false`)
- **폴백 없음**: 모든 AI 함수에서 폴백 제거 완료. AI 실패 시 500 에러 반환, 프론트에서 에러/재시도 UI 표시
- **thinking 파트 필터링**: Gemini 2.5 Flash thinking 모델의 `thought: true` 파트 자동 필터링
- **검증 레이어**: `_shared/validators.ts`에서 score→grade 재계산 (AI grade 무시), findSpec() 헬퍼
- **외부 시세**: `analyze-price`가 네이버 쇼핑(신품) + 네이버 카페/블로그(중고 매물) + 다나와 병렬 조회
- **중고 시세 검색**: 카페/블로그에서 가격 추출(만원/원 패턴) → 이상치 제거 → 중앙값 → AI가 상태 반영 ±조정
- **본문 파싱**: `parse-product`가 OG 태그 + HTML 본문 텍스트 추출 (당근/번개장터/중고나라)
- **컨텍스트 체인**: `analyze-price`가 `fitness_analyses` 결과를 조회하여 AI 프롬프트에 포함
- **프롬프트 설계**: 모든 프롬프트가 전자제품+비전자 제품(가구/자전거/캠핑 등) 범용 대응
- **AI 요청 최소화**: grade(코드 재계산), newLowestPrice(실데이터), estimated_used_price(hallucination 방지)는 AI에 요청하지 않음
- **구조화된 분석**: analyze-fitness 4섹션, analyze-price 3섹션 구조로 일관된 품질 보장
- **사양 후처리**: `validateSpecs()`로 카테고리에 맞지 않는 사양 자동 필터링 (전자제품에 원목 등)
- **DB 텍스트 정제**: `sanitizeForDb()`로 null 바이트, lone surrogate 등 제거 후 삽입

### 범용 설계 원칙 (반드시 준수)
- **모든 중고 제품 대응**: 노트북, 스마트폰뿐 아니라 가구, 자전거, 캠핑용품, 의류, 주방용품, 스포츠용품, 유아용품 등 모든 종류 지원
- **전자제품 편향 금지**: 프롬프트, 코드, 예시에 특정 카테고리(노트북, CPU 등) 편향된 내용 넣지 말 것
- **프롬프트 예시는 범용으로**: 예시를 넣을 때 특정 제품(노트북 등)에만 해당하는 예시 금지, 어떤 카테고리에도 적용되는 범용 예시 사용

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
# Android 빌드 (Metro 없이 독립 실행되도록 JS 번들 내장 필수)
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res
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
- Supabase Secrets: NAVER_CLIENT_ID, NAVER_CLIENT_SECRET (네이버 쇼핑/카페/블로그 검색 API)

## 진행 상황
- [x] AI 파이프라인 전면 개선 (Phase A~D 완료)
  - _shared/ 공통 모듈화, claude.ts 삭제, 5개 함수 인라인 코드→import 교체
  - validators.ts: score→grade 재계산, clampScore, validateModelName
  - parse-product: HTML 본문 파싱 강화 (extractBodyText), 프롬프트 강화
  - analyze-fitness: grade 검증 (폴백은 Phase G에서 제거됨)
  - analyze-price: 가격 0원 처리, 감가율 기반 폴백, 외부 시세 연동, 컨텍스트 체인
  - naver-shopping.ts + danawa.ts: 외부 시세 조회 (graceful degradation)
  - FinalResult.tsx: 가격 0원 UI, 시세 출처 배지
  - types.ts: PriceAnalysis에 fair_price_range, market_data_source 추가
  - colors.ts: infoLight 색상 추가
- [x] AI 프롬프트 전면 개선 (Phase E 완료)
  - 모든 프롬프트 범용화: 전자제품 편향 제거, 가구/자전거/캠핑/의류/주방 등 모든 중고 제품 대응
  - parse-product: 범용 systemPrompt + 카테고리별 추출 가이드 + 폴백 regex 20개로 확장 + pros/cons 제거
  - match-model: 범용 systemPrompt + newLowestPrice AI 요청 제거(항상 null) + matchRate 60 미만 필터
  - suggest-purposes: 카테고리 템플릿 전부 삭제 → 항상 AI 동적 목적 생성 (제품명+카테고리 기반)
  - analyze-fitness: 4섹션 구조화(중요한것/강점/약점/종합) + grade AI 요청 제거 + estimated_used_price AI 요청 제거(null)
  - analyze-price: 3섹션 구조화(산정근거/판매가평가/구매조언) + grade/new_lowest_price AI 요청 제거 + 카테고리별 감가율 가이드
  - validators.ts: findSpec() 헬퍼 추가
  - types.ts: Alternative.estimated_used_price → number | null
  - FitnessResult.tsx: estimated_used_price null일 때 가격 미표시
- [x] 카테고리 템플릿 제거 → AI 동적 목적 생성 (Phase F 완료)
  - suggest-purposes: PURPOSE_TEMPLATES(80줄) + classifyCategory 삭제, 항상 AI 호출
  - flowStore: suggestedPurposes, purposesLoading, purposesError 상태 추가
  - useAnalysisFlow: fetchPurposes() 추가 (goToPurpose에서 API 호출, 목 데이터 지원)
  - PurposeSelector: category prop 제거 → purposes/loading/error prop, 로딩/에러 UI
  - AnalysisFlowScreen: PurposeSelector에 purposes/loading/error/onRetry prop 전달
  - constants.ts: DEFAULT_PURPOSES, CATEGORY_PURPOSES 삭제
- [x] 폴백 전면 제거 + AI 재시도 강화 (Phase G 완료)
  - gemini.ts: 재시도 2회→3회, 지수 백오프(1초→2초→4초→8초)
  - suggest-purposes: GENERIC_FALLBACK 삭제, AI 실패 시 500 에러 반환
  - analyze-fitness: analyzeFitnessFallback() 전체 삭제, AI 실패 시 에러 반환
  - analyze-price: analyzePriceFallback() 전체 삭제, AI 실패 시 에러 반환
  - flowStore: purposesError 상태 추가
  - PurposeSelector: 에러 UI (다시 시도 버튼 + 건너뛰기), 인라인 폴백 삭제
  - AnalysisFlowScreen: error/onRetry prop 전달
- [x] 첫 실제 테스트 버그 수정 (Phase H 완료)
  - gemini.ts: `responseMimeType: "application/json"` 기본 적용 (AI JSON 강제 출력)
  - gemini.ts: thinking 파트 필터링 (`thought: true` 파트 제외, 마지막 non-thinking 파트 사용)
  - gemini.ts: per-function `thinkingBudget` 옵션 추가 (기본 0, match-model은 2048)
  - gemini.ts: MAX_RETRIES 3→2, 타임아웃 thinking 여부에 따라 30초/60초 자동 조절
  - parse-product: DB 삽입 시 `sanitizeForDb()` 텍스트 정제 (unicode escape 에러 해결)
  - parse-product: `extractBodyText()` 당근마켓 Remix 구조 대응
  - parse-product: `validateSpecs()` 카테고리 부적합 사양 자동 필터링
  - parse-product: `extractSpecsFallback()` 삭제, AI 실패 시 에러 전파
  - match-model: 판매자 모델명 최우선 프롬프트 + thinking 활성화 (thinkingBudget: 2048)
  - match-model: 빈 후보 폴백 삭제, AI 실패 시 500 에러
  - suggest-purposes: specs 파라미터 제거, 제품명+카테고리만으로 목적 생성
  - PurposeSelector: "기타" 클릭 시 직접 입력 TextInput UI 추가
  - 5개 Edge Function 전부 재배포 완료
- [x] 전체 11단계 플로우 E2E 테스트 + 실데이터 버그 수정 (Phase I 완료)
  - 1-11단계: 전체 플로우 실 디바이스 테스트 완료
  - analyze-fitness/analyze-price: 인증 체크 제거 (다른 함수와 통일)
  - analyze-fitness/analyze-price: 에러 응답 200으로 변환 (프론트에서 에러 메시지 표시)
  - parseJsonResponse: JSON.parse 직접 시도 우선 + regex 폴백 (JSON 파싱 에러 해결)
  - PurposeSelector: "기타" 체크 강화 (`p.id === 'other' || p.label === '기타'`)
  - suggest-purposes: AI "기타" 생성 금지 + 필터링
  - 모든 AI 프롬프트에 `오늘 날짜: ${today}` 추가 (날짜 착각 문제 해결)
- [x] 네이버 API 연동 + 중고 시세 검색 (Phase J 완료)
  - 네이버 쇼핑 API 키 등록 (NAVER_CLIENT_ID, NAVER_CLIENT_SECRET)
  - naver-used-price.ts (신규): 카페/블로그 검색 → 가격 추출(만원/원 패턴) → 이상치 제거 → 중앙값 산출
  - analyze-price: 신품 시세(네이버 쇼핑) + 중고 매물 시세(카페/블로그) 병렬 조회
  - AI 프롬프트에 실제 중고 매물 가격 데이터 주입 → 실데이터 기반 적정가 산정
  - 중고 매물 못 찾으면 AI에게 명시 + 이유 분석 (폴백 없음)
- [ ] 판매가 인식 오류 (Phase K 예정)
  - 당근마켓 OG태그/JSON-LD 가격이 실제 표시 가격과 다른 경우 처리 필요
