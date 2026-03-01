import {create} from 'zustand';
import {
  FlowStep,
  Product,
  ProductSpec,
  ModelCandidate,
  FitnessAnalysis,
  Alternative,
  PriceAnalysis,
  PriceReference,
  Purpose,
} from '../lib/types';

interface FlowState {
  // Current step
  step: FlowStep;

  // Shared URL data
  sharedUrl: string | null;
  platform: string | null;

  // Product data (populated after parsing)
  product: Product | null;
  specs: ProductSpec[];

  // Model matching
  modelCandidates: ModelCandidate[];
  selectedModel: ModelCandidate | null;

  // Collection & purpose
  selectedCollectionId: string | null;
  selectedPurposeId: string | null;
  selectedPurposeLabel: string | null;

  // Suggested purposes (from AI)
  suggestedPurposes: Purpose[] | null;
  purposesLoading: boolean;
  purposesError: boolean;

  // Fitness analysis (populated after AI analysis)
  fitnessAnalysis: FitnessAnalysis | null;
  alternatives: Alternative[];

  // Price analysis (populated after price analysis)
  priceAnalysis: PriceAnalysis | null;
  priceReferences: PriceReference[];

  // Error state
  error: string | null;

  // Actions
  setStep: (step: FlowStep) => void;
  startFlow: (url: string, platform: string) => void;
  setProductData: (product: Product, specs: ProductSpec[]) => void;
  setModelCandidates: (candidates: ModelCandidate[]) => void;
  selectModel: (model: ModelCandidate | null) => void;
  setCollection: (collectionId: string | null) => void;
  setPurpose: (purposeId: string | null, purposeLabel: string | null) => void;
  setSuggestedPurposes: (purposes: Purpose[] | null) => void;
  setPurposesLoading: (loading: boolean) => void;
  setPurposesError: (error: boolean) => void;
  setFitnessData: (
    fitness: FitnessAnalysis,
    alts: Alternative[],
  ) => void;
  setPriceData: (
    analysis: PriceAnalysis,
    refs: PriceReference[],
  ) => void;
  setError: (error: string) => void;
  reset: () => void;
}

const initialState = {
  step: 'share' as FlowStep,
  sharedUrl: null,
  platform: null,
  product: null,
  specs: [],
  modelCandidates: [],
  selectedModel: null,
  selectedCollectionId: null,
  selectedPurposeId: null,
  selectedPurposeLabel: null,
  suggestedPurposes: null,
  purposesLoading: false,
  purposesError: false,
  fitnessAnalysis: null,
  alternatives: [],
  priceAnalysis: null,
  priceReferences: [],
  error: null,
};

export const useFlowStore = create<FlowState>((set) => ({
  ...initialState,

  setStep: (step) => set({step}),

  startFlow: (url, platform) =>
    set({
      ...initialState,
      step: 'share',
      sharedUrl: url,
      platform,
    }),

  setProductData: (product, specs) =>
    set({product, specs}),

  setModelCandidates: (candidates) =>
    set({modelCandidates: candidates}),

  selectModel: (model) =>
    set({selectedModel: model}),

  setCollection: (collectionId) =>
    set({selectedCollectionId: collectionId}),

  setPurpose: (purposeId, purposeLabel) =>
    set({
      selectedPurposeId: purposeId,
      selectedPurposeLabel: purposeLabel,
    }),

  setSuggestedPurposes: (purposes) =>
    set({suggestedPurposes: purposes}),

  setPurposesLoading: (loading) =>
    set({purposesLoading: loading}),

  setPurposesError: (error) =>
    set({purposesError: error}),

  setFitnessData: (fitness, alts) =>
    set({
      fitnessAnalysis: fitness,
      alternatives: alts,
    }),

  setPriceData: (analysis, refs) =>
    set({
      priceAnalysis: analysis,
      priceReferences: refs,
    }),

  setError: (error) => set({error}),

  reset: () => set(initialState),
}));
