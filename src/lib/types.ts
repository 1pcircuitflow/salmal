// ─── Database Types ─────────────────────────────────────────

export type Grade = 'great' | 'ok' | 'bad';

export type ProductStatus =
  | 'parsing'
  | 'parsed'
  | 'analyzing'
  | 'complete'
  | 'error';

export type PurchaseState = boolean | null; // true=샀다, false=패스, null=미정

export interface Collection {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  purpose_id: string | null;
  purpose_label: string | null;
  purpose_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  user_id: string;
  collection_id: string | null;
  source_url: string;
  source_platform: string;
  title: string;
  description: string | null;
  price: number;
  image_url: string | null;
  identified_name: string | null;
  identified_brand: string | null;
  identified_category: string | null;
  status: ProductStatus;
  purchased: PurchaseState;
  purchased_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductSpec {
  id: string;
  product_id: string;
  icon: string;
  key: string;
  value: string;
  is_positive: boolean;
  sort_order: number;
}

export interface FitnessAnalysis {
  id: string;
  product_id: string;
  purpose_id: string;
  purpose_label: string;
  score: number;
  grade: Grade;
  title: string;
  analysis_text: string;
  pros: string[];
  cons: string[];
  raw_ai_response: Record<string, unknown> | null;
  created_at: string;
}

export interface Alternative {
  id: string;
  fitness_analysis_id: string;
  name: string;
  emoji: string;
  fitness_score: number;
  estimated_used_price: number | null;
  reason: string;
  coupang_url: string | null;
  sort_order: number;
}

export interface PriceAnalysis {
  id: string;
  product_id: string;
  listed_price: number;
  fair_price: number;
  fair_price_range?: { min: number; max: number };
  new_lowest_price: number;
  price_grade: Grade;
  price_difference: number;
  analysis_text: string;
  market_data_source?: string;
  raw_ai_response: Record<string, unknown> | null;
  created_at: string;
}

export interface PriceReference {
  id: string;
  price_analysis_id: string;
  icon: string;
  label: string;
  price_text: string;
  tag: string;
  url: string | null;
  sort_order: number;
}

// ─── Flow Types ─────────────────────────────────────────────

export type FlowStep =
  | 'share'
  | 'parsing'
  | 'specResult'
  | 'specMatching'
  | 'modelSelect'
  | 'collectionPicker'
  | 'purpose'
  | 'fitnessLoading'
  | 'fitness'
  | 'priceLoading'
  | 'finalResult';

export const FLOW_STEPS: FlowStep[] = [
  'share',
  'parsing',
  'specResult',
  'specMatching',
  'modelSelect',
  'collectionPicker',
  'purpose',
  'fitnessLoading',
  'fitness',
  'priceLoading',
  'finalResult',
];

export interface ModelCandidate {
  name: string;
  matchRate: number;
  matchReason: string;
  keySummary: string;
  newLowestPrice: number | null;
}

export interface MatchModelResponse {
  candidates: ModelCandidate[];
}

export interface Purpose {
  id: string;
  icon: string;
  label: string;
  desc: string;
}

// ─── API Response Types ─────────────────────────────────────

export interface ParseProductResponse {
  product: Product;
  specs: ProductSpec[];
}

export interface AnalyzeFitnessResponse {
  fitness: FitnessAnalysis;
  alternatives: Alternative[];
}

export interface AnalyzePriceResponse {
  priceAnalysis: PriceAnalysis;
  references: PriceReference[];
}

// ─── Collection Detail Types ────────────────────────────────

export interface RankedProduct extends Product {
  specs: ProductSpec[];
  fitnessAnalysis: FitnessAnalysis | null;
  priceAnalysis: PriceAnalysis | null;
  alternatives: Alternative[];
  priceReferences: PriceReference[];
  combinedScore: number; // weighted fitness + price score
  rank: number;
}
