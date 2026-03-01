import {Grade, Purpose} from './types';

// Flow phase definitions (for progress bar coloring)
export const FLOW_PHASES = {
  parsing: {steps: [0, 1, 2], color: '#8B5CF6'},
  fitness: {steps: [3, 4, 5], color: '#F59E0B'},
  price: {steps: [6, 7, 8], color: '#10B981'},
} as const;

// Phase labels
export const PHASE_LABELS = {
  parsing: '파싱',
  fitness: '목적분석',
  price: '가격분석',
} as const;

// Grade display config
export const GRADE_CONFIG: Record<Grade, {label: string; emoji: string}> = {
  great: {label: '극상', emoji: '🟢'},
  ok: {label: '보통', emoji: '🟡'},
  bad: {label: '비추', emoji: '🔴'},
};

// Default purposes
export const DEFAULT_PURPOSES: Purpose[] = [
  {id: 'edu', icon: '📚', label: '교육용', desc: '문서작업, 온라인 강의'},
  {id: 'game', icon: '🎮', label: '고사양 게임용', desc: 'AAA 타이틀, 스팀 게임'},
  {id: 'code', icon: '💻', label: '코딩용', desc: '개발환경, IDE, 빌드'},
  {id: 'video', icon: '🎬', label: '영상편집용', desc: '프리미어, 다빈치'},
  {id: 'other', icon: '✏️', label: '기타', desc: '직접 입력'},
];

// Category-specific purposes
export const CATEGORY_PURPOSES: Record<string, Purpose[]> = {
  laptop: [
    {id: 'edu', icon: '📚', label: '교육용', desc: '문서작업, 온라인 강의'},
    {id: 'game', icon: '🎮', label: '고사양 게임용', desc: 'AAA 타이틀, 스팀 게임'},
    {id: 'code', icon: '💻', label: '코딩용', desc: '개발환경, IDE, 빌드'},
    {id: 'video', icon: '🎬', label: '영상편집용', desc: '프리미어, 다빈치'},
    {id: 'portable', icon: '🎒', label: '휴대용', desc: '가벼운 외근, 카페 작업'},
  ],
  phone: [
    {id: 'daily', icon: '📱', label: '일상용', desc: 'SNS, 메신저, 웹서핑'},
    {id: 'camera', icon: '📷', label: '카메라 중심', desc: '사진, 영상 촬영'},
    {id: 'game', icon: '🎮', label: '모바일 게임', desc: '원신, 배그 등 고사양'},
    {id: 'work', icon: '💼', label: '업무용', desc: '메일, 일정, 메모'},
  ],
  tablet: [
    {id: 'note', icon: '📝', label: '필기용', desc: '수업 필기, 노트'},
    {id: 'media', icon: '🎥', label: '미디어 감상', desc: '넷플릭스, 유튜브'},
    {id: 'draw', icon: '🎨', label: '드로잉용', desc: '그림, 일러스트'},
    {id: 'edu', icon: '📚', label: '교육용', desc: '인강, 전자책'},
  ],
  audio: [
    {id: 'commute', icon: '🚇', label: '통근/통학', desc: '대중교통, 도보'},
    {id: 'sport', icon: '🏃', label: '운동용', desc: '러닝, 헬스'},
    {id: 'work', icon: '💼', label: '업무/회의', desc: '통화, 화상회의'},
    {id: 'music', icon: '🎵', label: '음악 감상', desc: '고음질 감상'},
  ],
};

// Supported platforms
export const PLATFORMS: Record<string, {name: string; emoji: string; color: string}> = {
  daangn: {name: '당근마켓', emoji: '🥕', color: '#FF6F0F'},
  bunjang: {name: '번개장터', emoji: '⚡', color: '#D32F2F'},
  joongna: {name: '중고나라', emoji: '🏪', color: '#2E7D32'},
};

// URL patterns for platform detection
export const PLATFORM_URL_PATTERNS: Record<string, RegExp> = {
  daangn: /daangn\.com|karrot\.com|당근마켓/i,
  bunjang: /bunjang\.co\.kr|번개장터/i,
  joongna: /joongna\.com|중고나라/i,
};

// Ranking badge config
export const RANK_BADGES = [
  {rank: 1, emoji: '🥇', color: '#FFD700'},
  {rank: 2, emoji: '🥈', color: '#C0C0C0'},
  {rank: 3, emoji: '🥉', color: '#CD7F32'},
] as const;

// Collection emoji options
export const COLLECTION_EMOJIS = [
  '💻', '📱', '🎮', '🎧', '📷', '⌚', '🖥️', '🎹',
  '🚲', '🏠', '👟', '👜', '📚', '🛋️', '🍳', '🔧',
];
