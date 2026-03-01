import {Grade} from './types';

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
