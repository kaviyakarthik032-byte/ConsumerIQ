export type PageId =
  | 'splash'
  | 'auth'
  | 'landing'
  | 'onboarding'
  | 'home'
  | 'welcome'
  | 'analyze_idea'
  | 'founder_setup'
  | 'idea'
  | 'problem'
  | 'target_customer'
  | 'differentiator'
  | 'market_pricing'
  | 'competition'
  | 'validation_status'
  | 'review'
  | 'planning'
  | 'ai_chat'
  | 'ready_to_validate'
  | 'ai_analysis'
  | 'analysis_stage'
  | 'results'
  | 'recommendation'
  | 'full_dashboard'
  | 'dashboard'
  | 'reports'
  | 'profile';

export type AnalysisStageKey =
  | 'competitors'
  | 'competitor_analysis'
  | 'market_demand'
  | 'customer_interest'
  | 'market_trends'
  | 'pricing'
  | 'pricing_potential'
  | 'scalability'
  | 'execution'
  | 'execution_feasibility'
  | 'recommendation'
  | 'final_recommendation';

export interface OnboardingAnswers {
  role?: string;
  ideaStage?: string;
  validationPriority?: string;
  primaryGoal?: string;
}

export interface UserAccount {
  name: string;
  email: string;
  isLoggedIn: boolean;
  avatar?: string;
  isVerified?: boolean;
}

export interface ProductInput {
  product_name: string;
  problem_solved: string;
  target_audience: string;
  category: string;
  price: string;
  differentiator: string;
  // Optional enriched fields for backend processing
  build_type?: string;
  description?: string;
  target_location?: string;
  monetization_model?: string;
  pricing_strategy?: string;
  knows_competitors?: 'yes' | 'no' | string;
  competitor_names?: string;
  validation_stage?: string;
  chatResponses?: { [questionId: string]: string };
}

export interface ChatQuestion {
  id: string;
  question: string;
  options?: string[];
  contextHint?: string;
  placeholder?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

export interface SampleIdea {
  id: string;
  name: string;
  problem_solved: string;
  target_audience: string;
  category: string;
  price: string;
  differentiator: string;
  build_type?: string;
  description?: string;
  badge: string;
  tagline: string;
  target_location?: string;
  monetization_model?: string;
  pricing_strategy?: string;
  knows_competitors?: 'yes' | 'no' | string;
  competitor_names?: string;
  validation_stage?: string;
}

export interface MetricItem {
  score: number;
  explanation: string;
}

export interface DemandTrendPoint {
  month: string;
  demand: number;
  projected: number;
}

export interface SentimentPoint {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

export interface CompetitorComparisonPoint {
  metric: string;
  userProduct: number;
  competitorA: number;
  competitorB: number;
  competitorC: number;
}

export interface CompetitorDetailCard {
  name: string;
  price: string;
  keyFeature: string;
  strength: string;
  weakness: string;
}

export interface RadarPoint {
  subject: string;
  score: number;
  benchmark: number;
  fullMark: number;
}

export interface InsightItem {
  id: string;
  title: string;
  description: string;
  type: 'positive' | 'neutral' | 'warning' | 'info';
  tag: string;
}

export interface SearchSource {
  title: string;
  domain: string;
  snippet: string;
  url: string;
  relevance: string;
  badge?: string;
}

export type RecommendationType = 'BUILD' | 'REFINE' | 'PIVOT' | 'STOP';

export interface AnalysisResult {
  id?: string;
  product: ProductInput;
  overallScore: number;
  recommendation: RecommendationType;
  confidence: number;
  explanation: string;
  metrics: {
    marketDemand: MetricItem;
    customerDesirability: MetricItem;
    competitivePosition: MetricItem;
    marketTrend: MetricItem;
    pricingPotential: MetricItem;
    executionFeasibility: MetricItem;
    scalability: MetricItem;
    marketViability?: MetricItem;
  };
  charts: {
    demandTrend: DemandTrendPoint[];
    sentiment: SentimentPoint[];
    competitorComparison: CompetitorComparisonPoint[];
    radarViability: RadarPoint[];
    pricingComparison?: {
      category: string;
      low: number;
      median: number;
      high: number;
      userPrice: number;
      verdict: 'Competitive' | 'Premium' | 'Affordable' | 'High-risk';
    };
  };
  competitors?: CompetitorDetailCard[];
  differentiationInsight?: string;
  insights: InsightItem[];
  reasons: string[];
  strengths: string[];
  risks: string[];
  sources: SearchSource[];
  nextSteps: string[];
  timestamp?: string;
}

export interface ValidationReportSummary {
  id: string;
  productName: string;
  category: string;
  overallScore: number;
  recommendation: RecommendationType;
  targetAudience: string;
  price: string;
  createdAt: string;
  result: AnalysisResult;
}

