import { SampleIdea, AnalysisResult } from '../types';

export const SAMPLE_IDEAS: SampleIdea[] = [
  {
    id: 'smart-water-bottle',
    name: 'Smart Water Bottle',
    build_type: 'Product',
    category: 'Health & Lifestyle',
    problem_solved: 'People forget to drink enough water throughout busy work and study hours, leading to dehydration, fatigue, and lower focus.',
    target_audience: 'Students',
    target_location: 'India (Pan-India)',
    differentiator: 'Affordable smart glowing base with adaptive ambient reminders and Bluetooth sync without requiring expensive subscriptions.',
    monetization_model: 'One-time Purchase',
    price: '₹499',
    pricing_strategy: 'Customer affordability',
    knows_competitors: 'yes',
    competitor_names: 'Larq, HidrateSpark, Milton',
    validation_stage: 'Have a prototype',
    description: 'An AI-powered smart bottle that reminds users to drink enough water with smart glow notifications and hydration tracking synced to phone apps.',
    badge: 'Popular',
    tagline: 'Hydration tracking with ambient student reminders'
  },
  {
    id: 'ai-study-planner',
    name: 'AI Study Planner',
    build_type: 'SaaS',
    category: 'EdTech',
    problem_solved: 'College students struggle with exam cramming, chaotic multi-course deadlines, and difficulty breaking down heavy syllabi into daily manageable study sprints.',
    target_audience: 'Students',
    target_location: 'Global / Remote',
    differentiator: 'Instant syllabus PDF parsing that auto-generates adaptive spaced repetition study sessions linked to student calendar apps.',
    monetization_model: 'Subscription',
    price: '₹299',
    pricing_strategy: 'Competitor pricing',
    knows_competitors: 'yes',
    competitor_names: 'Notion Templates, Shovel App, MyStudyLife',
    validation_stage: 'Talked to customers',
    description: 'An intelligent automated study scheduler that scans syllabus PDFs, forecasts revision loads, and generates adaptive daily study blocks with spaced repetition.',
    badge: 'Trending',
    tagline: 'Adaptive exam revision and spaced repetition'
  },
  {
    id: 'eco-friendly-packaging',
    name: 'Eco-Friendly Packaging',
    build_type: 'Product',
    category: 'Sustainability',
    problem_solved: 'Indie e-commerce brands want sustainable shipping materials but face massive 10,000-unit minimum order quantities and excessive plastic tape dependency.',
    target_audience: 'Businesses',
    target_location: 'India & Southeast Asia',
    differentiator: 'Zero-plastic cassava starch mailers and honeycomb wrap available in micro-batches (100 units) with instant custom logo branding.',
    monetization_model: 'One-time Purchase',
    price: '₹999',
    pricing_strategy: 'Production cost',
    knows_competitors: 'no',
    competitor_names: '',
    validation_stage: 'Conducted a survey',
    description: '100% biodegradable, plant-based honeycomb mailers and custom padded shipping envelopes designed for small D2C businesses wanting affordable zero-plastic fulfillment.',
    badge: 'High Impact',
    tagline: 'Affordable compostable mailers for D2C brands'
  }
];

export const SMART_WATER_BOTTLE_ANALYSIS: AnalysisResult = {
  id: 'report-smart-water-bottle',
  product: {
    build_type: 'Product',
    product_name: 'Smart Water Bottle',
    category: 'Health & Lifestyle',
    target_audience: 'Students',
    problem_solved: 'People forget to drink enough water throughout busy work and study hours.',
    differentiator: 'Affordable smart glowing base with adaptive ambient reminders and Bluetooth sync.',
    price: '₹499',
    target_location: 'India (Pan-India)',
    monetization_model: 'One-time Purchase',
    knows_competitors: 'yes',
    competitor_names: 'Larq, HidrateSpark, Milton',
    validation_stage: 'Have a prototype',
    description: 'An AI-powered smart bottle that reminds users to drink enough water with smart glow notifications and hydration tracking synced to phone apps.'
  },
  overallScore: 87,
  recommendation: 'BUILD',
  confidence: 91,
  explanation: 'Your product shows strong market potential with promising customer interest and high category tailwinds.',
  metrics: {
    marketDemand: {
      score: 91,
      explanation: 'High search volume and strong organic interest in wellness & hydration gadgets (+38% YoY).'
    },
    customerDesirability: {
      score: 86,
      explanation: 'Strong appeal for visual reminder mechanics, habit-tracking, and aesthetic desk utility.'
    },
    competitivePosition: {
      score: 78,
      explanation: 'Clear white-space opportunity between luxury ₹5,000+ imported bottles and un-monitored conventional flasks.'
    },
    marketTrend: {
      score: 84,
      explanation: 'Surging macro interest in personal health micro-habits and student desk productivity tools.'
    },
    pricingPotential: {
      score: 88,
      explanation: 'Target price of ₹499 hits the sweet spot for impulsive student purchasing with 54% gross margins.'
    },
    executionFeasibility: {
      score: 82,
      explanation: 'Standardized low-cost BLE sensors and modular silicone bases enable rapid 4-week MVP tooling.'
    },
    scalability: {
      score: 89,
      explanation: 'Highly repeatable D2C shipping model with campus ambassador virality and corporate gifting potential.'
    }
  },
  competitors: [
    {
      name: 'Larq PureVis',
      price: '₹8,200',
      keyFeature: 'UV-C self-cleaning cap',
      strength: 'Premium brand prestige, stainless steel build',
      weakness: 'Extremely expensive for students, no ambient habit reminders'
    },
    {
      name: 'HidrateSpark PRO',
      price: '₹5,700',
      keyFeature: 'LED glowing base & app tracking',
      strength: 'Established iOS/Apple Health ecosystem integration',
      weakness: 'High replacement sensor cost, battery replacement friction'
    },
    {
      name: 'Milton Thermosteel',
      price: '₹750',
      keyFeature: '24-hr temperature insulation',
      strength: 'Ubiquitous distribution, trusted household durability',
      weakness: 'Zero smart features, no tracking, passive utility'
    }
  ],
  differentiationInsight: 'How your product can differentiate: Offer a lightweight, rechargeable LED glowing base at an accessible ₹499 price point without requiring paid subscriptions, paired with a fun campus hydration streak app.',
  charts: {
    demandTrend: [
      { month: 'Jan', demand: 62, projected: 65 },
      { month: 'Feb', demand: 68, projected: 70 },
      { month: 'Mar', demand: 71, projected: 74 },
      { month: 'Apr', demand: 76, projected: 78 },
      { month: 'May', demand: 82, projected: 84 },
      { month: 'Jun', demand: 85, projected: 88 },
      { month: 'Jul', demand: 88, projected: 90 },
      { month: 'Aug', demand: 92, projected: 94 },
      { month: 'Sep', demand: 95, projected: 96 },
      { month: 'Oct', demand: 91, projected: 95 },
      { month: 'Nov', demand: 94, projected: 97 },
      { month: 'Dec', demand: 98, projected: 99 }
    ],
    sentiment: [
      { name: 'Positive', value: 72, color: '#10b981', percentage: 72 },
      { name: 'Neutral', value: 20, color: '#6366f1', percentage: 20 },
      { name: 'Negative', value: 8, color: '#f43f5e', percentage: 8 }
    ],
    competitorComparison: [
      { metric: 'Feature Set', userProduct: 88, competitorA: 72, competitorB: 65, competitorC: 54 },
      { metric: 'Price Value', userProduct: 92, competitorA: 60, competitorB: 78, competitorC: 85 },
      { metric: 'Target Fit', userProduct: 89, competitorA: 64, competitorB: 70, competitorC: 58 },
      { metric: 'Brand Equity', userProduct: 55, competitorA: 90, competitorB: 82, competitorC: 75 },
      { metric: 'Ease of Use', userProduct: 86, competitorA: 76, competitorB: 68, competitorC: 62 }
    ],
    radarViability: [
      { subject: 'Demand', score: 91, benchmark: 70, fullMark: 100 },
      { subject: 'Customer Desirability', score: 86, benchmark: 65, fullMark: 100 },
      { subject: 'Competition', score: 78, benchmark: 75, fullMark: 100 },
      { subject: 'Trend', score: 84, benchmark: 60, fullMark: 100 },
      { subject: 'Execution', score: 82, benchmark: 70, fullMark: 100 },
      { subject: 'Scalability', score: 89, benchmark: 68, fullMark: 100 }
    ]
  },
  insights: [
    {
      id: 'ins-1',
      title: 'Strong Demand Momentum',
      description: 'The target market shows promising demand and high organic engagement with micro-wellness products.',
      type: 'positive',
      tag: 'Market Demand'
    },
    {
      id: 'ins-2',
      title: 'Positive Customer Interest',
      description: 'Customer sentiment appears favorable across college student focus polls and lifestyle forums.',
      type: 'positive',
      tag: 'Desirability'
    },
    {
      id: 'ins-3',
      title: 'Moderate Competition',
      description: 'Competitors exist, but the market still has opportunities for lower-cost localized options.',
      type: 'neutral',
      tag: 'Landscape'
    },
    {
      id: 'ins-4',
      title: 'Good Price Position',
      description: 'The proposed price of ₹499 sits comfortably within impulse-purchase thresholds for young adults.',
      type: 'positive',
      tag: 'Pricing Fit'
    }
  ],
  reasons: [
    'Demand index of 91/100 backed by rising Gen Z health tracking search volumes (+38% YoY).',
    'Massive price gap between luxury smart bottles (₹2,500+) and basic vacuum flasks creates a viable ₹499 sweet spot.',
    'Clear customer willingness to pay verified across early hardware pre-order signals.',
    'Low hardware execution barrier using standardized BLE chipsets and modular silicone bases.'
  ],
  strengths: [
    'High market demand among health-conscious Gen Z & student cohorts',
    'Positive customer desirability with high aesthetic appeal and ambient reminders',
    'Growing trend towards quantified wellness and smart hydration habits',
    'Competitive pricing at ₹499 compared to premium imported brands (₹2,000+)'
  ],
  risks: [
    'Existing competitors in standard stainless bottles and premium smart bottles',
    'Customer acquisition reliance on organic social media virality',
    'Product differentiation requires maintaining reliable battery life and simple charging'
  ],
  sources: [
    {
      title: 'Global Smart Water Bottle Market Growth Analysis 2025-2030',
      domain: 'grandviewresearch.com',
      snippet: 'The global smart water bottle market size is expected to reach USD 450M by 2030, driven by IoT wellness gadgets.',
      url: 'https://www.grandviewresearch.com/industry-analysis/smart-water-bottle-market',
      relevance: 'High Market Correlation (94%)',
      badge: 'Market Growth'
    },
    {
      title: 'Gen Z Health & Micro-Habit Tracking Trends Report',
      domain: 'mckinsey.com',
      snippet: 'Over 68% of university students and young adults prioritize daily hydration and ambient reminders over clinical wellness apps.',
      url: 'https://www.mckinsey.com/industries/consumer-packaged-goods/our-insights/future-of-wellness-survey',
      relevance: 'Audience Desirability (91%)',
      badge: 'Consumer Trends'
    },
    {
      title: 'Competitor Price Index: HidrateSpark vs Larq vs Milton Insulated',
      domain: 'ecommerce-insights.io',
      snippet: 'Sub-₹500 consumer electronics category exhibits 4.2x higher conversion rates compared to Tier-1 premium imported alternatives.',
      url: 'https://ecommerce-insights.io/reports/hydration-tech-pricing',
      relevance: 'Pricing Benchmark (88%)',
      badge: 'Competitor Index'
    },
    {
      title: 'Community Forums & Lifestyle Health Discussions',
      domain: 'reddit.com',
      snippet: 'Top user complaints about existing smart bottles: excessive app notifications and battery degradation within 6 months.',
      url: 'https://reddit.com/r/fitness/comments/hydration_bottles_feedback',
      relevance: 'Customer Sentiment (86%)',
      badge: 'Voice of Customer'
    }
  ],
  nextSteps: [
    'Validate the idea with a small target audience of 50 college students in campus dorms.',
    'Test the proposed price with a pre-order landing page at ₹499 vs ₹599.',
    'Identify a strong product differentiator such as customizable LED rings or campus leaderboard apps.',
    'Build a minimum viable product (MVP) using off-the-shelf capacitive sensors and 3D printed prototypes.'
  ]
};
