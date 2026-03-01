import {useCallback, useState} from 'react';
import {useFlowStore} from '../stores/flowStore';
import {supabase} from '../lib/supabase';
import {FlowStep, ModelCandidate, Purpose} from '../lib/types';

// 실제 Supabase Edge Function 사용
const USE_MOCK_DATA = false;

const MOCK_PRODUCT = {
  id: 'mock-product-1',
  user_id: 'mock-user',
  source_url: 'https://www.daangn.com/articles/123456789',
  source_platform: 'daangn',
  title: 'ASUS TUF Gaming F15 노트북 팝니다',
  description:
    'ASUS TUF Gaming F15 FX507ZC\ni5-12500H / RTX 3050 / RAM 16GB / SSD 512GB\n15.6인치 FHD 144Hz\n구매한지 1년 정도 됐고 상태 좋습니다.\n게임용으로 쓰다가 맥북으로 갈아타서 팝니다.',
  price: 680000,
  image_url: null,
  identified_name: 'ASUS TUF Gaming F15 FX507ZC',
  identified_brand: 'ASUS',
  identified_category: 'laptop',
  status: 'parsed' as const,
  collection_id: null,
  purchased: null,
  purchased_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const MOCK_SPECS = [
  {id: '1', product_id: 'mock-product-1', icon: '⚡', key: 'CPU', value: 'i5-12500H (12세대)', is_positive: true, sort_order: 0},
  {id: '2', product_id: 'mock-product-1', icon: '🎮', key: 'GPU', value: 'RTX 3050 4GB', is_positive: true, sort_order: 1},
  {id: '3', product_id: 'mock-product-1', icon: '🧠', key: 'RAM', value: '16GB DDR5', is_positive: true, sort_order: 2},
  {id: '4', product_id: 'mock-product-1', icon: '💾', key: '저장장치', value: 'SSD 512GB', is_positive: false, sort_order: 3},
  {id: '5', product_id: 'mock-product-1', icon: '🖥️', key: '화면', value: '15.6인치 FHD 144Hz', is_positive: true, sort_order: 4},
  {id: '6', product_id: 'mock-product-1', icon: '📅', key: '사용기간', value: '약 1년', is_positive: true, sort_order: 5},
];

const MOCK_FITNESS = {
  id: 'mock-fitness-1',
  product_id: 'mock-product-1',
  purpose_id: 'game',
  purpose_label: '고사양 게임용',
  score: 72,
  grade: 'ok' as const,
  title: '게이밍용으로 괜찮지만, GPU가 조금 아쉬워요',
  analysis_text:
    'RTX 3050은 AAA 게임을 중옵 정도에서 구동 가능합니다. i5-12500H CPU와 16GB RAM은 게이밍에 충분하지만, GPU 성능이 고사양 게임에는 다소 부족할 수 있습니다. 이 가격대에서는 합리적인 선택이지만, 고사양을 원하신다면 RTX 3060 이상을 추천드립니다.',
  pros: ['12세대 i5 CPU 성능 우수', '16GB DDR5 RAM 충분', '144Hz 디스플레이'],
  cons: ['RTX 3050은 고사양 게임에 부족', 'SSD 512GB 용량 아쉬움'],
  raw_ai_response: null,
  created_at: new Date().toISOString(),
};

const MOCK_ALTERNATIVES = [
  {
    id: 'alt-1',
    fitness_analysis_id: 'mock-fitness-1',
    name: 'Lenovo Legion 5 RTX 3060',
    emoji: '💻',
    fitness_score: 88,
    estimated_used_price: 750000,
    reason: 'RTX 3060으로 고사양 게임 중고옵 가능',
    coupang_url: null,
    sort_order: 0,
  },
  {
    id: 'alt-2',
    fitness_analysis_id: 'mock-fitness-1',
    name: 'HP Victus RTX 4050',
    emoji: '🖥️',
    fitness_score: 92,
    estimated_used_price: 850000,
    reason: '최신 RTX 4050으로 대부분의 게임 고옵 가능',
    coupang_url: null,
    sort_order: 1,
  },
];

const MOCK_PRICE = {
  id: 'mock-price-1',
  product_id: 'mock-product-1',
  listed_price: 680000,
  fair_price: 720000,
  new_lowest_price: 1150000,
  price_grade: 'great' as const,
  price_difference: -40000,
  analysis_text:
    '적정 중고가(720,000원) 대비 40,000원 저렴합니다. 동일 사양 중고 매물 대비 가성비가 좋은 편이며, 신품 최저가(1,150,000원) 대비 약 41% 할인된 가격입니다.',
  raw_ai_response: null,
  created_at: new Date().toISOString(),
};

const MOCK_PRICE_REFS = [
  {id: 'ref-1', price_analysis_id: 'mock-price-1', icon: '🛒', label: '네이버 쇼핑 최저가', price_text: '1,150,000원', tag: '신품', url: 'https://shopping.naver.com', sort_order: 0},
  {id: 'ref-2', price_analysis_id: 'mock-price-1', icon: '🔍', label: '중고나라 시세', price_text: '650,000~750,000원', tag: '시세', url: 'https://search.naver.com', sort_order: 1},
  {id: 'ref-3', price_analysis_id: 'mock-price-1', icon: '🥕', label: '당근마켓 유사 매물', price_text: '700,000~780,000원', tag: '매물', url: 'https://daangn.com', sort_order: 2},
];

const MOCK_PURPOSES: Purpose[] = [
  {id: 'game', icon: '🎮', label: '고사양 게임용', desc: 'AAA 게임, 스팀'},
  {id: 'code', icon: '💻', label: '코딩용', desc: '개발환경, IDE'},
  {id: 'video', icon: '🎬', label: '영상편집용', desc: '프리미어, 다빈치'},
  {id: 'edu', icon: '📚', label: '교육용', desc: '문서작업, 온라인 강의'},
  {id: 'other', icon: '✏️', label: '기타', desc: '직접 입력'},
];

const MOCK_MODEL_CANDIDATES: ModelCandidate[] = [
  {
    name: 'ASUS TUF Gaming F15 FX507ZC-HN002',
    matchRate: 94,
    matchReason: 'i5-12500H, RTX 3050, 16GB DDR5, 512GB SSD 사양이 정확히 일치합니다. 15.6인치 FHD 144Hz 디스플레이도 동일합니다.',
    keySummary: 'i5-12500H / RTX 3050 / 16GB / 512GB',
    newLowestPrice: 1150000,
  },
  {
    name: 'ASUS TUF Gaming F15 FX507ZC-HN004',
    matchRate: 82,
    matchReason: 'CPU, GPU, RAM이 동일하지만 SSD 용량이 1TB인 상위 모델입니다. 가격이 더 높으므로 512GB 모델과 구분 필요합니다.',
    keySummary: 'i5-12500H / RTX 3050 / 16GB / 1TB',
    newLowestPrice: 1280000,
  },
  {
    name: 'ASUS TUF Gaming F15 FX507ZM',
    matchRate: 68,
    matchReason: 'CPU는 동일하지만 GPU가 RTX 3060으로 한 등급 높은 모델입니다. RTX 3050이라고 명시되어 있으므로 일치율이 낮습니다.',
    keySummary: 'i5-12500H / RTX 3060 / 16GB / 512GB',
    newLowestPrice: 1350000,
  },
];

export function useAnalysisFlow() {
  const store = useFlowStore();
  const [matchingLoading, setMatchingLoading] = useState(false);

  const goToStep = useCallback(
    (step: FlowStep) => {
      store.setStep(step);
    },
    [store],
  );

  // Step 1 → Step 2: Start parsing
  const startParsing = useCallback(async () => {
    store.setStep('parsing');

    if (USE_MOCK_DATA) {
      // 목 데이터 사용 (2초 딜레이)
      setTimeout(() => {
        store.setProductData(MOCK_PRODUCT as any, MOCK_SPECS as any);
        store.setStep('specResult');
      }, 2000);
      return;
    }

    try {
      console.log('[parse] calling edge function with url:', store.sharedUrl);

      // 디버깅: raw fetch로 에러 body 확인
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;
      console.log('[parse] auth token exists:', !!token);

      const {data, error} = await supabase.functions.invoke('parse-product', {
        body: {url: store.sharedUrl},
      });
      console.log('[parse] response data:', JSON.stringify(data)?.slice(0, 300));
      console.log('[parse] response error:', error);

      if (error) {
        // non-2xx: raw fetch로 에러 body 직접 읽기
        try {
          const rawRes = await fetch(
            `https://uoofrbpelocosaopthtc.supabase.co/functions/v1/parse-product`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvb2ZyYnBlbG9jb3Nhb3B0aHRjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjE5MjksImV4cCI6MjA4NzgzNzkyOX0.SJYLz6AAn-UJSqZu8rMR1Dptws87ROqwAcZTfEr_oBU',
              },
              body: JSON.stringify({url: store.sharedUrl}),
            },
          );
          const rawBody = await rawRes.text();
          console.error('[parse] RAW response status:', rawRes.status, 'body:', rawBody);
        } catch (rawErr: any) {
          console.error('[parse] RAW fetch failed:', rawErr.message);
        }
        throw error;
      }

      store.setProductData(data.product, data.specs);
      store.setStep('specResult');
    } catch (err: any) {
      console.error('[parse] catch error:', err.message, err);
      store.setError(err.message || '파싱에 실패했습니다');
      store.setStep('specResult');
    }
  }, [store]);

  // specResult → specMatching → modelSelect: AI model matching
  const startModelMatching = useCallback(async () => {
    setMatchingLoading(true);
    store.setStep('specMatching');

    if (USE_MOCK_DATA) {
      setTimeout(() => {
        store.setModelCandidates(MOCK_MODEL_CANDIDATES);
        setMatchingLoading(false);
        store.setStep('modelSelect');
      }, 2500);
      return;
    }

    try {
      console.log('[match-model] calling edge function for product:', store.product?.id);
      const {data, error} = await supabase.functions.invoke('match-model', {
        body: {product_id: store.product?.id},
      });
      console.log('[match-model] response:', JSON.stringify(data)?.slice(0, 500));

      if (error) {
        // Supabase는 non-2xx를 error로 반환하지만 data에 body가 올 수 있음
        console.error('[match-model] supabase error:', error.message, 'data:', JSON.stringify(data));
        throw error;
      }

      if (data?.debugError) {
        console.warn('[match-model] AI fallback reason:', data.debugError);
      }

      if (data?.candidates && data.candidates.length > 0) {
        store.setModelCandidates(data.candidates);
        store.setStep('modelSelect');
      } else {
        console.log('[match-model] no candidates, skipping to collectionPicker');
        store.setStep('collectionPicker');
      }
    } catch (err: any) {
      console.error('[match-model] error:', err.message);
      // 매칭 실패 시 컬렉션 선택으로 넘어감
      store.setStep('collectionPicker');
    } finally {
      setMatchingLoading(false);
    }
  }, [store]);

  // modelSelect → collectionPicker: 선택된 모델로 제품 정보 업데이트
  const confirmModel = useCallback(
    async (model: ModelCandidate) => {
      store.selectModel(model);

      // DB에 선택된 모델명 업데이트 (실제 모드에서만)
      if (!USE_MOCK_DATA && store.product?.id) {
        try {
          await supabase
            .from('products')
            .update({identified_name: model.name})
            .eq('id', store.product.id);
        } catch (err) {
          console.error('[confirmModel] DB update error:', err);
        }
      }

      store.setStep('collectionPicker');
    },
    [store],
  );

  // modelSelect → collectionPicker: 모델 선택 건너뛰기
  const skipModelSelect = useCallback(() => {
    store.selectModel(null);
    store.setStep('collectionPicker');
  }, [store]);

  // Step 3 → Step 4: Go to collection picker
  const goToCollectionPicker = useCallback(() => {
    store.setStep('collectionPicker');
  }, [store]);

  // Step 4a → Step 4b: Go to purpose selector + fetch AI purposes
  const goToPurpose = useCallback(async () => {
    store.setPurposesLoading(true);
    store.setSuggestedPurposes(null);
    store.setPurposesError(false);
    store.setStep('purpose');

    if (USE_MOCK_DATA) {
      setTimeout(() => {
        store.setSuggestedPurposes(MOCK_PURPOSES);
        store.setPurposesLoading(false);
      }, 1500);
      return;
    }

    try {
      const productName = store.product?.identified_name || store.product?.title || '';
      const category = store.product?.identified_category || '기타';

      const {data, error} = await supabase.functions.invoke('suggest-purposes', {
        body: {
          product_name: productName,
          category,
        },
      });

      if (error) throw error;

      if (data?.purposes && data.purposes.length > 0) {
        store.setSuggestedPurposes(data.purposes);
      }
    } catch (err: any) {
      console.error('[suggest-purposes] error:', err.message);
      store.setPurposesError(true);
    } finally {
      store.setPurposesLoading(false);
    }
  }, [store]);

  // Step 4b → Step 5 or Step 7: Select purpose (or skip)
  const selectPurpose = useCallback(
    async (purposeId: string | null, purposeLabel: string | null) => {
      store.setPurpose(purposeId, purposeLabel);

      if (!purposeId || purposeId === '_skip') {
        store.setStep('priceLoading');
        analyzePriceInternal();
      } else {
        store.setStep('fitnessLoading');
        analyzeFitnessInternal(purposeId, purposeLabel);
      }
    },
    [store],
  );

  // Internal: Fitness analysis
  const analyzeFitnessInternal = useCallback(
    async (purposeId: string, purposeLabel: string | null) => {
      if (USE_MOCK_DATA) {
        setTimeout(() => {
          store.setFitnessData(
            {...MOCK_FITNESS, purpose_id: purposeId, purpose_label: purposeLabel || ''} as any,
            MOCK_ALTERNATIVES as any,
          );
          store.setStep('fitness');
        }, 3000);
        return;
      }

      try {
        const {data, error} = await supabase.functions.invoke(
          'analyze-fitness',
          {
            body: {
              product_id: store.product?.id,
              purpose_id: purposeId,
              purpose_label: purposeLabel,
            },
          },
        );

        if (error) throw error;
        if (data?.error) throw new Error(data.error);

        store.setFitnessData(data.fitness, data.alternatives);
        store.setStep('fitness');
      } catch (err: any) {
        store.setError(err.message || '적합도 분석에 실패했습니다');
        store.setStep('fitness');
      }
    },
    [store],
  );

  // Step 6 → Step 7: Continue to price analysis
  const continueToPriceAnalysis = useCallback(() => {
    store.setStep('priceLoading');
    analyzePriceInternal();
  }, [store]);

  // Internal: Price analysis
  const analyzePriceInternal = useCallback(async () => {
    if (USE_MOCK_DATA) {
      setTimeout(() => {
        store.setPriceData(MOCK_PRICE as any, MOCK_PRICE_REFS as any);
        store.setStep('finalResult');
      }, 3000);
      return;
    }

    try {
      const response = await supabase.functions.invoke('analyze-price', {
        body: {product_id: store.product?.id},
      });

      if (response.error) throw response.error;
      if (response.data?.error) throw new Error(response.data.error);

      store.setPriceData(response.data.priceAnalysis, response.data.references);
      store.setStep('finalResult');
    } catch (err: any) {
      store.setError(err.message || '가격 분석에 실패했습니다');
      store.setStep('finalResult');
    }
  }, [store]);

  // Reset flow
  const resetFlow = useCallback(() => {
    store.reset();
  }, [store]);

  return {
    // State
    step: store.step,
    sharedUrl: store.sharedUrl,
    platform: store.platform,
    product: store.product,
    specs: store.specs,
    modelCandidates: store.modelCandidates,
    selectedModel: store.selectedModel,
    matchingLoading,
    selectedCollectionId: store.selectedCollectionId,
    selectedPurposeId: store.selectedPurposeId,
    selectedPurposeLabel: store.selectedPurposeLabel,
    suggestedPurposes: store.suggestedPurposes,
    purposesLoading: store.purposesLoading,
    purposesError: store.purposesError,
    fitnessAnalysis: store.fitnessAnalysis,
    alternatives: store.alternatives,
    priceAnalysis: store.priceAnalysis,
    priceReferences: store.priceReferences,
    error: store.error,

    // Actions
    goToStep,
    startParsing,
    startModelMatching,
    confirmModel,
    skipModelSelect,
    goToCollectionPicker,
    goToPurpose,
    selectPurpose,
    continueToPriceAnalysis,
    resetFlow,
    startFlow: store.startFlow,
    setCollection: store.setCollection,
  };
}
