import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {supabase} from '../lib/supabase';
import {
  Product,
  ProductSpec,
  FitnessAnalysis,
  Alternative,
  PriceAnalysis,
  PriceReference,
  PurchaseState,
  RankedProduct,
} from '../lib/types';

const USE_MOCK_DATA = false;

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    user_id: 'mock-user',
    collection_id: 'col-1',
    source_url: 'https://www.daangn.com/articles/111',
    source_platform: 'daangn',
    title: 'ASUS TUF Gaming F15 노트북',
    description: 'i5-12500H / RTX 3050 / 16GB / SSD 512GB / 15.6 FHD 144Hz',
    price: 680000,
    image_url: null,
    identified_name: 'ASUS TUF Gaming F15 FX507ZC',
    identified_brand: 'ASUS',
    identified_category: 'laptop',
    status: 'complete',
    purchased: null,
    purchased_at: null,
    created_at: '2026-02-28T08:00:00Z',
    updated_at: '2026-02-28T08:05:00Z',
  },
  {
    id: 'prod-2',
    user_id: 'mock-user',
    collection_id: 'col-1',
    source_url: 'https://www.daangn.com/articles/222',
    source_platform: 'daangn',
    title: 'Lenovo Legion 5 게이밍 노트북',
    description: 'Ryzen 7 6800H / RTX 3060 / 16GB / SSD 512GB / 15.6 FHD 165Hz',
    price: 780000,
    image_url: null,
    identified_name: 'Lenovo Legion 5 15ACH6H',
    identified_brand: 'Lenovo',
    identified_category: 'laptop',
    status: 'complete',
    purchased: true,
    purchased_at: '2026-02-28T12:00:00Z',
    created_at: '2026-02-27T14:00:00Z',
    updated_at: '2026-02-28T12:00:00Z',
  },
  {
    id: 'prod-3',
    user_id: 'mock-user',
    collection_id: 'col-1',
    source_url: 'https://www.bunjang.co.kr/products/333',
    source_platform: 'bunjang',
    title: 'HP Victus 16 게이밍 노트북',
    description: 'i7-12700H / RTX 4050 / 16GB / SSD 512GB / 16.1 FHD 144Hz',
    price: 920000,
    image_url: null,
    identified_name: 'HP Victus 16-d1000',
    identified_brand: 'HP',
    identified_category: 'laptop',
    status: 'complete',
    purchased: false,
    purchased_at: null,
    created_at: '2026-02-26T10:00:00Z',
    updated_at: '2026-02-26T10:10:00Z',
  },
  {
    id: 'prod-4',
    user_id: 'mock-user',
    collection_id: 'col-2',
    source_url: 'https://www.daangn.com/articles/444',
    source_platform: 'daangn',
    title: '아이폰 15 Pro 256GB 블루티타늄',
    description: 'A17 Pro / 256GB / 배터리 95% / AppleCare+ 내년 3월까지',
    price: 1150000,
    image_url: null,
    identified_name: 'iPhone 15 Pro 256GB',
    identified_brand: 'Apple',
    identified_category: 'phone',
    status: 'complete',
    purchased: null,
    purchased_at: null,
    created_at: '2026-02-27T09:00:00Z',
    updated_at: '2026-02-27T09:10:00Z',
  },
  {
    id: 'prod-5',
    user_id: 'mock-user',
    collection_id: 'col-2',
    source_url: 'https://www.joongna.com/products/555',
    source_platform: 'joongna',
    title: '아이폰 14 Pro Max 256GB 딥퍼플',
    description: 'A16 Bionic / 256GB / 배터리 89% / 기스 약간 있음',
    price: 850000,
    image_url: null,
    identified_name: 'iPhone 14 Pro Max 256GB',
    identified_brand: 'Apple',
    identified_category: 'phone',
    status: 'complete',
    purchased: null,
    purchased_at: null,
    created_at: '2026-02-25T16:00:00Z',
    updated_at: '2026-02-25T16:10:00Z',
  },
  {
    id: 'prod-6',
    user_id: 'mock-user',
    collection_id: 'col-3',
    source_url: 'https://www.daangn.com/articles/666',
    source_platform: 'daangn',
    title: '아이패드 Air 5세대 256GB + 애플펜슬 2',
    description: 'M1칩 / 256GB / WiFi / 스페이스 그레이 / 펜슬 포함',
    price: 620000,
    image_url: null,
    identified_name: 'iPad Air 5th Gen 256GB',
    identified_brand: 'Apple',
    identified_category: 'tablet',
    status: 'complete',
    purchased: true,
    purchased_at: '2026-02-26T18:00:00Z',
    created_at: '2026-02-24T11:00:00Z',
    updated_at: '2026-02-26T18:00:00Z',
  },
  {
    id: 'prod-7',
    user_id: 'mock-user',
    collection_id: null,
    source_url: 'https://www.daangn.com/articles/777',
    source_platform: 'daangn',
    title: '소니 WH-1000XM5 헤드폰',
    description: '노이즈캔슬링 / LDAC / 30시간 배터리 / 블랙',
    price: 250000,
    image_url: null,
    identified_name: 'Sony WH-1000XM5',
    identified_brand: 'Sony',
    identified_category: 'audio',
    status: 'complete',
    purchased: null,
    purchased_at: null,
    created_at: '2026-02-28T07:00:00Z',
    updated_at: '2026-02-28T07:10:00Z',
  },
  {
    id: 'prod-8',
    user_id: 'mock-user',
    collection_id: null,
    source_url: 'https://www.bunjang.co.kr/products/888',
    source_platform: 'bunjang',
    title: '삼성 갤럭시 S24 Ultra 512GB',
    description: 'S펜 / 512GB / 배터리 97% / 풀박스',
    price: 1080000,
    image_url: null,
    identified_name: 'Samsung Galaxy S24 Ultra 512GB',
    identified_brand: 'Samsung',
    identified_category: 'phone',
    status: 'complete',
    purchased: false,
    purchased_at: null,
    created_at: '2026-02-23T15:00:00Z',
    updated_at: '2026-02-23T15:10:00Z',
  },
];

// ─── Mock analysis data per product ────────────────────────

const MOCK_SPECS: Record<string, ProductSpec[]> = {
  'prod-1': [
    {id: 's1-1', product_id: 'prod-1', icon: '⚡', key: 'CPU', value: 'i5-12500H', is_positive: true, sort_order: 0},
    {id: 's1-2', product_id: 'prod-1', icon: '🎮', key: 'GPU', value: 'RTX 3050 4GB', is_positive: true, sort_order: 1},
    {id: 's1-3', product_id: 'prod-1', icon: '🧠', key: 'RAM', value: '16GB', is_positive: true, sort_order: 2},
    {id: 's1-4', product_id: 'prod-1', icon: '💾', key: 'SSD', value: '512GB', is_positive: false, sort_order: 3},
    {id: 's1-5', product_id: 'prod-1', icon: '🖥️', key: '화면', value: '15.6" FHD 144Hz', is_positive: true, sort_order: 4},
  ],
  'prod-2': [
    {id: 's2-1', product_id: 'prod-2', icon: '⚡', key: 'CPU', value: 'Ryzen 7 6800H', is_positive: true, sort_order: 0},
    {id: 's2-2', product_id: 'prod-2', icon: '🎮', key: 'GPU', value: 'RTX 3060 6GB', is_positive: true, sort_order: 1},
    {id: 's2-3', product_id: 'prod-2', icon: '🧠', key: 'RAM', value: '16GB', is_positive: true, sort_order: 2},
    {id: 's2-4', product_id: 'prod-2', icon: '💾', key: 'SSD', value: '512GB', is_positive: false, sort_order: 3},
    {id: 's2-5', product_id: 'prod-2', icon: '🖥️', key: '화면', value: '15.6" FHD 165Hz', is_positive: true, sort_order: 4},
  ],
  'prod-3': [
    {id: 's3-1', product_id: 'prod-3', icon: '⚡', key: 'CPU', value: 'i7-12700H', is_positive: true, sort_order: 0},
    {id: 's3-2', product_id: 'prod-3', icon: '🎮', key: 'GPU', value: 'RTX 4050 6GB', is_positive: true, sort_order: 1},
    {id: 's3-3', product_id: 'prod-3', icon: '🧠', key: 'RAM', value: '16GB', is_positive: true, sort_order: 2},
    {id: 's3-4', product_id: 'prod-3', icon: '💾', key: 'SSD', value: '512GB', is_positive: false, sort_order: 3},
    {id: 's3-5', product_id: 'prod-3', icon: '🖥️', key: '화면', value: '16.1" FHD 144Hz', is_positive: true, sort_order: 4},
  ],
  'prod-4': [
    {id: 's4-1', product_id: 'prod-4', icon: '⚡', key: '칩셋', value: 'A17 Pro', is_positive: true, sort_order: 0},
    {id: 's4-2', product_id: 'prod-4', icon: '💾', key: '저장', value: '256GB', is_positive: false, sort_order: 1},
    {id: 's4-3', product_id: 'prod-4', icon: '🔋', key: '배터리', value: '95%', is_positive: true, sort_order: 2},
    {id: 's4-4', product_id: 'prod-4', icon: '📷', key: '카메라', value: '48MP 메인', is_positive: true, sort_order: 3},
    {id: 's4-5', product_id: 'prod-4', icon: '🛡️', key: 'AppleCare+', value: '2027년 3월까지', is_positive: true, sort_order: 4},
  ],
  'prod-5': [
    {id: 's5-1', product_id: 'prod-5', icon: '⚡', key: '칩셋', value: 'A16 Bionic', is_positive: true, sort_order: 0},
    {id: 's5-2', product_id: 'prod-5', icon: '💾', key: '저장', value: '256GB', is_positive: false, sort_order: 1},
    {id: 's5-3', product_id: 'prod-5', icon: '🔋', key: '배터리', value: '89%', is_positive: false, sort_order: 2},
    {id: 's5-4', product_id: 'prod-5', icon: '📷', key: '카메라', value: '48MP 메인', is_positive: true, sort_order: 3},
    {id: 's5-5', product_id: 'prod-5', icon: '⚠️', key: '외관', value: '기스 약간', is_positive: false, sort_order: 4},
  ],
  'prod-6': [
    {id: 's6-1', product_id: 'prod-6', icon: '⚡', key: '칩셋', value: 'M1', is_positive: true, sort_order: 0},
    {id: 's6-2', product_id: 'prod-6', icon: '💾', key: '저장', value: '256GB', is_positive: true, sort_order: 1},
    {id: 's6-3', product_id: 'prod-6', icon: '📶', key: '연결', value: 'WiFi only', is_positive: false, sort_order: 2},
    {id: 's6-4', product_id: 'prod-6', icon: '✏️', key: '펜슬', value: 'Apple Pencil 2 포함', is_positive: true, sort_order: 3},
  ],
  'prod-7': [
    {id: 's7-1', product_id: 'prod-7', icon: '🔇', key: 'ANC', value: '업계 최고 수준', is_positive: true, sort_order: 0},
    {id: 's7-2', product_id: 'prod-7', icon: '🎵', key: '코덱', value: 'LDAC 지원', is_positive: true, sort_order: 1},
    {id: 's7-3', product_id: 'prod-7', icon: '🔋', key: '배터리', value: '30시간', is_positive: true, sort_order: 2},
    {id: 's7-4', product_id: 'prod-7', icon: '⚖️', key: '무게', value: '250g', is_positive: false, sort_order: 3},
  ],
  'prod-8': [
    {id: 's8-1', product_id: 'prod-8', icon: '⚡', key: '칩셋', value: 'Snapdragon 8 Gen 3', is_positive: true, sort_order: 0},
    {id: 's8-2', product_id: 'prod-8', icon: '💾', key: '저장', value: '512GB', is_positive: true, sort_order: 1},
    {id: 's8-3', product_id: 'prod-8', icon: '🔋', key: '배터리', value: '97%', is_positive: true, sort_order: 2},
    {id: 's8-4', product_id: 'prod-8', icon: '✏️', key: 'S펜', value: '포함', is_positive: true, sort_order: 3},
    {id: 's8-5', product_id: 'prod-8', icon: '📦', key: '구성', value: '풀박스', is_positive: true, sort_order: 4},
  ],
};

const MOCK_FITNESS: Record<string, FitnessAnalysis> = {
  'prod-1': {
    id: 'fit-1', product_id: 'prod-1', purpose_id: 'game', purpose_label: '고사양 게임용',
    score: 72, grade: 'ok',
    title: '게이밍용으로 괜찮지만 GPU가 조금 아쉬워요',
    analysis_text: 'RTX 3050은 4GB VRAM으로 AAA 게임(사이버펑크, 엘든링 등)을 중옵 30~50fps 정도에서 구동할 수 있습니다. 롤이나 발로란트 같은 e스포츠 타이틀은 고옵에서도 문제없습니다. i5-12500H는 12코어로 게임 로딩과 멀티태스킹에 충분하며, 16GB DDR5 RAM도 대부분의 게임에 넉넉합니다. 다만 고사양 게임을 고옵 이상으로 즐기시려면 RTX 3060 6GB 이상을 추천드립니다. 이 가격대에서는 가성비 좋은 선택입니다.',
    pros: ['12세대 i5-12500H 12코어로 멀티태스킹 우수', '144Hz 디스플레이로 부드러운 게임 화면', '16GB DDR5 RAM 넉넉한 용량', 'e스포츠 타이틀 고옵 구동 가능'],
    cons: ['RTX 3050 4GB는 최신 AAA 고옵에 부족', 'SSD 512GB는 대작 게임 2~3개면 가득', 'VRAM 4GB로 고해상도 텍스처 한계'],
    raw_ai_response: null, created_at: '2026-02-28T08:05:00Z',
  },
  'prod-2': {
    id: 'fit-2', product_id: 'prod-2', purpose_id: 'game', purpose_label: '고사양 게임용',
    score: 85, grade: 'great',
    title: '게이밍에 매우 적합한 구성입니다',
    analysis_text: 'RTX 3060 6GB는 AAA 게임 대부분을 중고옵 60fps로 쾌적하게 구동합니다. Ryzen 7 6800H는 8코어 16스레드로 게이밍과 스트리밍 동시 진행도 가능합니다. 165Hz 디스플레이는 고주사율 게이밍에 적합하며, e스포츠 타이틀에서 높은 프레임의 장점을 체감할 수 있습니다. 가격 대비 성능이 뛰어나 고사양 게이밍 입문용으로 추천합니다.',
    pros: ['RTX 3060 6GB로 AAA 중고옵 60fps 가능', 'Ryzen 7 6800H 8코어 멀티태스킹 우수', '165Hz 고주사율로 부드러운 게이밍', '가격 대비 성능 매우 뛰어남'],
    cons: ['SSD 512GB 용량 한계로 추가 저장장치 필요 가능', '무게가 다소 있어 휴대성 아쉬움'],
    raw_ai_response: null, created_at: '2026-02-28T08:05:00Z',
  },
  'prod-3': {
    id: 'fit-3', product_id: 'prod-3', purpose_id: 'game', purpose_label: '고사양 게임용',
    score: 91, grade: 'great',
    title: '고사양 게임에 가장 적합한 구성이에요',
    analysis_text: 'RTX 4050 6GB는 최신 DLSS 3.0을 지원하며, AAA 타이틀을 고옵 60fps 이상으로 구동 가능합니다. i7-12700H는 14코어 고성능 CPU로 게임 로딩 속도가 빠르고, 스트리밍이나 영상 작업도 병행할 수 있습니다. 16.1인치 큰 화면은 게임 몰입감에 유리합니다. 이 가격이 부담되신다면 Lenovo Legion 5 RTX 3060 모델이 가성비 대안입니다.',
    pros: ['RTX 4050 최신 GPU + DLSS 3.0 지원', 'i7-12700H 14코어 최고급 CPU', '16.1" 대화면으로 게임 몰입감 극대화', 'AAA 게임 고옵 60fps 이상 구동'],
    cons: ['3대 중 가격이 가장 높음 (920,000원)', 'SSD 512GB는 대작 설치에 부족할 수 있음', '배터리 소모가 빠를 수 있음'],
    raw_ai_response: null, created_at: '2026-02-26T10:10:00Z',
  },
  'prod-4': {
    id: 'fit-4', product_id: 'prod-4', purpose_id: 'daily', purpose_label: '일상용',
    score: 95, grade: 'great',
    title: '일상용으로 완벽한 플래그십입니다',
    analysis_text: 'A17 Pro 칩은 현존 최고 성능의 모바일 프로세서로, 모든 앱이 즉시 실행되고 멀티태스킹이 매끄럽습니다. SNS, 메신저, 웹서핑은 물론 고사양 게임까지 문제없습니다. 배터리 95%는 거의 새것 수준이며, AppleCare+가 2027년 3월까지 남아있어 수리 걱정도 없습니다. 256GB는 사진과 앱 저장에 다소 빡빡할 수 있으니 iCloud 사용을 권장합니다.',
    pros: ['A17 Pro 칩 현존 최고 모바일 성능', '배터리 95% 거의 새것 수준', 'AppleCare+ 2027년 3월까지 보증', '카메라 48MP 뛰어난 사진 품질'],
    cons: ['256GB 저장 용량으로 iCloud 의존 필요', '적정가보다 약간 높은 가격'],
    raw_ai_response: null, created_at: '2026-02-27T09:10:00Z',
  },
  'prod-5': {
    id: 'fit-5', product_id: 'prod-5', purpose_id: 'daily', purpose_label: '일상용',
    score: 68, grade: 'ok',
    title: '일상용으로 무난하지만 배터리와 외관이 아쉬워요',
    analysis_text: 'A16 Bionic은 2024년 기준으로도 충분한 성능을 제공합니다. 일상적인 SNS, 메신저, 웹서핑에는 전혀 부족함이 없습니다. 다만 배터리 89%는 충전 사이클이 상당히 진행된 상태로, 1~2년 내 배터리 교체가 필요할 수 있습니다 (교체 비용 약 15만원). 기스가 있다는 점도 감가 요인이며, AppleCare+ 등 보증이 없어 고장 시 수리비가 부담될 수 있습니다.',
    pros: ['A16 Bionic 여전히 충분한 성능', '48MP 카메라 우수', 'Pro Max 모델 대형 화면'],
    cons: ['배터리 89% - 1~2년 내 교체 필요 (약 15만원)', '기스 약간 있어 외관 상태 아쉬움', 'AppleCare+ 등 보증 없음', '적정가보다 10만원 비싼 가격'],
    raw_ai_response: null, created_at: '2026-02-25T16:10:00Z',
  },
  'prod-6': {
    id: 'fit-6', product_id: 'prod-6', purpose_id: 'note', purpose_label: '필기용',
    score: 93, grade: 'great',
    title: '필기용으로 최고의 선택입니다',
    analysis_text: 'M1 칩의 빠른 반응 속도 덕분에 Apple Pencil로 필기할 때 지연 없이 자연스럽게 쓸 수 있습니다. GoodNotes, Notability 등 필기 앱이 완벽하게 최적화되어 있으며, 256GB 용량은 필기 노트 저장에 충분합니다. Apple Pencil 2가 포함되어 있어 별도 구매 비용(약 16만원)이 절약됩니다. 다만 WiFi 전용이라 외부에서 사용 시 핫스팟이 필요합니다.',
    pros: ['M1 칩 빠른 반응으로 필기 지연 없음', 'Apple Pencil 2 포함 (약 16만원 절약)', '256GB 필기 노트에 충분한 용량', '10.9" 화면 필기에 적절한 크기'],
    cons: ['WiFi 전용으로 외부 사용 시 핫스팟 필요', '셀룰러 모델 대비 기능 제한'],
    raw_ai_response: null, created_at: '2026-02-26T18:00:00Z',
  },
};

const MOCK_ALTERNATIVES: Record<string, Alternative[]> = {
  'prod-1': [
    {id: 'alt-1-1', fitness_analysis_id: 'fit-1', name: 'Lenovo Legion 5 RTX 3060', emoji: '💻', fitness_score: 85, estimated_used_price: 750000, reason: 'RTX 3060으로 고사양 게임 중고옵 가능', coupang_url: null, sort_order: 0},
    {id: 'alt-1-2', fitness_analysis_id: 'fit-1', name: 'HP Victus RTX 4050', emoji: '🖥️', fitness_score: 91, estimated_used_price: 850000, reason: 'RTX 4050으로 대부분 고옵 가능', coupang_url: null, sort_order: 1},
  ],
  'prod-5': [
    {id: 'alt-5-1', fitness_analysis_id: 'fit-5', name: 'iPhone 15 128GB', emoji: '📱', fitness_score: 88, estimated_used_price: 900000, reason: '최신 칩 + 더 나은 배터리', coupang_url: null, sort_order: 0},
  ],
};

const MOCK_PRICE: Record<string, PriceAnalysis> = {
  'prod-1': {
    id: 'pa-1', product_id: 'prod-1', listed_price: 680000, fair_price: 720000, new_lowest_price: 1150000,
    price_grade: 'great', price_difference: -40000,
    analysis_text: '동일 사양(i5-12500H/RTX 3050/16GB) 중고 매물 5건을 분석한 결과, 평균 시세는 700,000~750,000원입니다. 판매가 680,000원은 시세 하단에 위치하며, 신품 최저가(1,150,000원) 대비 약 41% 할인된 가격입니다. 사용기간 1년 기준 감가율도 적절합니다. 상태 확인 후 바로 구매해도 좋은 가격입니다.',
    raw_ai_response: null, created_at: '2026-02-28T08:05:00Z',
  },
  'prod-2': {
    id: 'pa-2', product_id: 'prod-2', listed_price: 780000, fair_price: 800000, new_lowest_price: 1350000,
    price_grade: 'great', price_difference: -20000,
    analysis_text: 'Lenovo Legion 5 RTX 3060 모델의 중고 시세는 780,000~850,000원대입니다. 판매가 780,000원은 시세 하단으로 매우 합리적입니다. 신품 최저가(1,350,000원) 대비 42% 할인이며, RTX 3060 GPU를 이 가격에 구할 수 있는 것은 좋은 기회입니다. 성능 대비 가성비가 뛰어난 매물입니다.',
    raw_ai_response: null, created_at: '2026-02-28T08:05:00Z',
  },
  'prod-3': {
    id: 'pa-3', product_id: 'prod-3', listed_price: 920000, fair_price: 880000, new_lowest_price: 1450000,
    price_grade: 'ok', price_difference: 40000,
    analysis_text: 'HP Victus RTX 4050 모델의 중고 시세는 850,000~920,000원대입니다. 판매가 920,000원은 시세 상단에 위치합니다. 신품 최저가(1,450,000원) 대비 37% 할인이지만, 동일 시세 대비 약간 비싼 편입니다. 880,000원 수준으로 가격 네고를 시도해보시는 것을 추천합니다.',
    raw_ai_response: null, created_at: '2026-02-26T10:10:00Z',
  },
  'prod-4': {
    id: 'pa-4', product_id: 'prod-4', listed_price: 1150000, fair_price: 1100000, new_lowest_price: 1550000,
    price_grade: 'ok', price_difference: 50000,
    analysis_text: 'iPhone 15 Pro 256GB의 중고 시세는 1,050,000~1,150,000원입니다. 판매가 1,150,000원은 시세 상단이지만, AppleCare+가 2027년 3월까지 남아있습니다. AppleCare+ 잔여 가치(약 8~10만원)를 감안하면 실질적으로 적정가 수준입니다. 배터리 95%도 양호한 상태입니다.',
    raw_ai_response: null, created_at: '2026-02-27T09:10:00Z',
  },
  'prod-5': {
    id: 'pa-5', product_id: 'prod-5', listed_price: 850000, fair_price: 750000, new_lowest_price: 1350000,
    price_grade: 'bad', price_difference: 100000,
    analysis_text: 'iPhone 14 Pro Max 256GB의 중고 시세는 700,000~800,000원입니다. 판매가 850,000원은 시세보다 10만원 이상 비쌉니다. 특히 배터리 89%(교체 비용 약 15만원)와 기스를 감안하면 실질 가치는 700,000원 이하입니다. 750,000원 이하로 네고하시거나, 다른 매물을 찾아보시는 것을 강력히 추천합니다.',
    raw_ai_response: null, created_at: '2026-02-25T16:10:00Z',
  },
  'prod-6': {
    id: 'pa-6', product_id: 'prod-6', listed_price: 620000, fair_price: 680000, new_lowest_price: 950000,
    price_grade: 'great', price_difference: -60000,
    analysis_text: 'iPad Air 5세대 256GB WiFi의 중고 시세는 550,000~650,000원이며, Apple Pencil 2 별도 구매 시 약 160,000원 추가입니다. 본체+펜슬 세트 620,000원은 개별 구매(약 710,000~810,000원) 대비 매우 저렴합니다. 펜슬 포함 가격으로는 시세보다 약 10만원 이상 저렴한 훌륭한 가격입니다.',
    raw_ai_response: null, created_at: '2026-02-26T18:00:00Z',
  },
  'prod-7': {
    id: 'pa-7', product_id: 'prod-7', listed_price: 250000, fair_price: 270000, new_lowest_price: 395000,
    price_grade: 'great', price_difference: -20000,
    analysis_text: 'Sony WH-1000XM5의 중고 시세는 250,000~300,000원입니다. 판매가 250,000원은 시세 하단으로 합리적입니다. 신품 최저가(395,000원) 대비 37% 할인이며, XM5는 출시 후에도 가격 방어가 잘 되는 모델이라 중고 가성비가 특히 좋습니다.',
    raw_ai_response: null, created_at: '2026-02-28T07:10:00Z',
  },
  'prod-8': {
    id: 'pa-8', product_id: 'prod-8', listed_price: 1080000, fair_price: 1050000, new_lowest_price: 1650000,
    price_grade: 'ok', price_difference: 30000,
    analysis_text: 'Galaxy S24 Ultra 512GB의 중고 시세는 1,000,000~1,100,000원입니다. 판매가 1,080,000원은 시세 중간으로 적정합니다. 배터리 97%(거의 새것)와 풀박스 구성을 감안하면 합리적인 가격입니다. 512GB 대용량 모델은 매물이 적어 프리미엄이 있는 편입니다.',
    raw_ai_response: null, created_at: '2026-02-23T15:10:00Z',
  },
};

const MOCK_PRICE_REFS: Record<string, PriceReference[]> = {
  'prod-1': [
    {id: 'ref-1-1', price_analysis_id: 'pa-1', icon: '🛒', label: '네이버 쇼핑 최저가', price_text: '1,150,000원', tag: '신품', url: 'https://shopping.naver.com', sort_order: 0},
    {id: 'ref-1-2', price_analysis_id: 'pa-1', icon: '🥕', label: '당근마켓 시세', price_text: '650,000~750,000원', tag: '시세', url: null, sort_order: 1},
  ],
  'prod-2': [
    {id: 'ref-2-1', price_analysis_id: 'pa-2', icon: '🛒', label: '네이버 쇼핑 최저가', price_text: '1,350,000원', tag: '신품', url: 'https://shopping.naver.com', sort_order: 0},
    {id: 'ref-2-2', price_analysis_id: 'pa-2', icon: '🥕', label: '당근마켓 시세', price_text: '750,000~850,000원', tag: '시세', url: null, sort_order: 1},
  ],
  'prod-4': [
    {id: 'ref-4-1', price_analysis_id: 'pa-4', icon: '🛒', label: '쿠팡 최저가', price_text: '1,550,000원', tag: '신품', url: 'https://coupang.com', sort_order: 0},
    {id: 'ref-4-2', price_analysis_id: 'pa-4', icon: '🥕', label: '당근마켓 시세', price_text: '1,050,000~1,150,000원', tag: '시세', url: null, sort_order: 1},
  ],
};

// ─── Query hooks ───────────────────────────────────────────

// Fetch single product with all related data
export function useProductDetail(productId: string | null) {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      if (!productId) return null;

      if (USE_MOCK_DATA) {
        const product = MOCK_PRODUCTS.find(p => p.id === productId) || null;
        return {
          product,
          specs: MOCK_SPECS[productId] || [],
          fitnessAnalysis: MOCK_FITNESS[productId] || null,
          alternatives: MOCK_ALTERNATIVES[productId] || [],
          priceAnalysis: MOCK_PRICE[productId] || null,
          priceReferences: MOCK_PRICE_REFS[productId] || [],
        };
      }

      const [productRes, specsRes, fitnessRes, priceRes] = await Promise.all([
        supabase.from('products').select('*').eq('id', productId).single(),
        supabase
          .from('product_specs')
          .select('*')
          .eq('product_id', productId)
          .order('sort_order'),
        supabase
          .from('fitness_analyses')
          .select('*, alternatives(*)')
          .eq('product_id', productId)
          .order('created_at', {ascending: false})
          .limit(1)
          .maybeSingle(),
        supabase
          .from('price_analyses')
          .select('*, price_references(*)')
          .eq('product_id', productId)
          .order('created_at', {ascending: false})
          .limit(1)
          .maybeSingle(),
      ]);

      return {
        product: productRes.data as Product,
        specs: (specsRes.data || []) as ProductSpec[],
        fitnessAnalysis: (fitnessRes.data as FitnessAnalysis) || null,
        alternatives: (fitnessRes.data?.alternatives || []) as Alternative[],
        priceAnalysis: (priceRes.data as PriceAnalysis) || null,
        priceReferences: (priceRes.data?.price_references ||
          []) as PriceReference[],
      };
    },
    enabled: !!productId,
  });
}

// Fetch all products in a collection with ranking
export function useCollectionProducts(collectionId: string | null) {
  return useQuery({
    queryKey: ['collection-products', collectionId],
    queryFn: async (): Promise<RankedProduct[]> => {
      if (!collectionId) return [];

      if (USE_MOCK_DATA) {
        const products = MOCK_PRODUCTS.filter(p => p.collection_id === collectionId);
        const ranked: RankedProduct[] = products.map(p => {
          const fitness = MOCK_FITNESS[p.id] || null;
          const price = MOCK_PRICE[p.id] || null;
          const fitnessScore = fitness?.score || 50;
          const priceScore = price
            ? Math.max(0, Math.min(100, 100 - ((p.price - (price.fair_price || p.price)) / p.price) * 100))
            : 50;
          const combinedScore = Math.round(fitnessScore * 0.6 + priceScore * 0.4);
          return {
            ...p,
            specs: MOCK_SPECS[p.id] || [],
            fitnessAnalysis: fitness,
            priceAnalysis: price,
            alternatives: MOCK_ALTERNATIVES[p.id] || [],
            priceReferences: MOCK_PRICE_REFS[p.id] || [],
            combinedScore,
            rank: 0,
          };
        });
        ranked.sort((a, b) => b.combinedScore - a.combinedScore);
        ranked.forEach((p, i) => { p.rank = i + 1; });
        return ranked;
      }

      const {data: products, error} = await supabase
        .from('products')
        .select(
          `
          *,
          product_specs(*),
          fitness_analyses(*, alternatives(*)),
          price_analyses(*, price_references(*))
        `,
        )
        .eq('collection_id', collectionId)
        .eq('status', 'complete')
        .order('created_at', {ascending: false});

      if (error) throw error;

      const ranked: RankedProduct[] = (products || []).map((p: any) => {
        const fitness = p.fitness_analyses?.[0] || null;
        const price = p.price_analyses?.[0] || null;

        const fitnessScore = fitness?.score || 50;
        const priceScore = price
          ? Math.max(
              0,
              Math.min(
                100,
                100 - ((p.price - (price.fair_price || p.price)) / p.price) * 100,
              ),
            )
          : 50;
        const combinedScore = Math.round(fitnessScore * 0.6 + priceScore * 0.4);

        return {
          ...p,
          specs: p.product_specs || [],
          fitnessAnalysis: fitness,
          priceAnalysis: price,
          alternatives: fitness?.alternatives || [],
          priceReferences: price?.price_references || [],
          combinedScore,
          rank: 0,
        };
      });

      ranked.sort((a, b) => b.combinedScore - a.combinedScore);
      ranked.forEach((p, i) => {
        p.rank = i + 1;
      });

      return ranked;
    },
    enabled: !!collectionId,
  });
}

// Update purchase state
export function useUpdatePurchaseState() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      purchased,
    }: {
      productId: string;
      purchased: PurchaseState;
    }) => {
      const {error} = await supabase
        .from('products')
        .update({
          purchased,
          purchased_at: purchased === true ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', productId);

      if (error) throw error;
    },
    onSuccess: (_, {productId}) => {
      queryClient.invalidateQueries({queryKey: ['product', productId]});
      queryClient.invalidateQueries({queryKey: ['collection-products']});
    },
  });
}

// Recent analyses for home screen
export function useRecentProducts(limit = 10) {
  return useQuery({
    queryKey: ['recent-products', limit],
    queryFn: async (): Promise<Product[]> => {
      if (USE_MOCK_DATA) {
        return MOCK_PRODUCTS
          .filter(p => p.status === 'complete')
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, limit);
      }

      const {data, error} = await supabase
        .from('products')
        .select('*')
        .eq('status', 'complete')
        .order('created_at', {ascending: false})
        .limit(limit);

      if (error) throw error;
      return data || [];
    },
  });
}
