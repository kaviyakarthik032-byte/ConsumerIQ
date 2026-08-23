import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  TrendingUp,
  Users,
  ShieldCheck,
  Zap,
  BarChart3,
  DollarSign,
  Layers,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Printer
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area
} from 'recharts';
import { AnalysisResult } from '../../types';
import { formatRupee, generatePricingTiers } from '../../utils/formatters';

interface FullDashboardPageProps {
  result: AnalysisResult;
  onResetAndAnalyzeAnother: () => void;
  onBackToRecommendation: () => void;
}

const SENTIMENT_COLORS = ['#10b981', '#6366f1', '#f59e0b'];

export const FullDashboardPage: React.FC<FullDashboardPageProps> = ({
  result,
  onResetAndAnalyzeAnother,
  onBackToRecommendation
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    const text = `ConsumerIQ Market Validation Report\nProduct: ${result.product.product_name}\nVerdict: ${result.recommendation} (${result.overallScore}/100)\n\nSummary: ${result.explanation}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const getBadgeStyle = (rec: string) => {
    switch (rec) {
      case 'BUILD':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'REFINE':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'PIVOT':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'STOP':
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  // 1. Demand trend & Search Velocity data - normalized to guarantee numbers
  const rawDemand = result.charts?.demandTrend;
  const demandData = (rawDemand && rawDemand.length > 0)
    ? rawDemand.map((item: any, idx: number) => {
        const demandVal = typeof item.demand === 'number'
          ? item.demand
          : typeof item.interest === 'number'
          ? item.interest
          : typeof item.value === 'number'
          ? item.value
          : Math.min(95, Math.max(30, 42 + idx * 10));

        const projectedVal = typeof item.projected === 'number'
          ? item.projected
          : typeof item.projection === 'number'
          ? item.projection
          : Math.min(100, demandVal + 6);

        let monthLabel = item.month || item.name || item.period || `M${idx + 1}`;
        if (monthLabel === 'M1') monthLabel = 'Jan';
        else if (monthLabel === 'M2') monthLabel = 'Feb';
        else if (monthLabel === 'M3') monthLabel = 'Mar';
        else if (monthLabel === 'M4') monthLabel = 'Apr';
        else if (monthLabel === 'M5') monthLabel = 'May';
        else if (monthLabel === 'M6') monthLabel = 'Jun';

        return {
          month: monthLabel,
          demand: demandVal,
          projected: projectedVal,
          searches: item.searches || (1200 + idx * 550)
        };
      })
    : [
        { month: 'Jan', demand: 42, projected: 48, searches: 1200 },
        { month: 'Feb', demand: 55, projected: 60, searches: 1650 },
        { month: 'Mar', demand: 68, projected: 74, searches: 2100 },
        { month: 'Apr', demand: 78, projected: 84, searches: 2750 },
        { month: 'May', demand: 86, projected: 92, searches: 3400 },
        { month: 'Jun', demand: 93, projected: 98, searches: 4200 }
      ];

  // 2. Sentiment / Desirability data
  const sentimentData = result.charts?.sentiment?.length
    ? result.charts.sentiment
    : [
        { name: 'Strong Intent', value: 62, color: '#10b981', percentage: 62 },
        { name: 'Moderate Interest', value: 26, color: '#6366f1', percentage: 26 },
        { name: 'Skeptical / Neutral', value: 12, color: '#f59e0b', percentage: 12 }
      ];

  // 3. Competitor Comparison data
  const competitorBarData = [
    { metric: 'Core Feature Fit', 'Your Idea': 88, 'Competitor A': 70, 'Competitor B': 76 },
    { metric: 'Price Advantage', 'Your Idea': 84, 'Competitor A': 65, 'Competitor B': 72 },
    { metric: 'User Convenience', 'Your Idea': 90, 'Competitor A': 74, 'Competitor B': 80 },
    { metric: 'Tech Automation', 'Your Idea': 86, 'Competitor A': 68, 'Competitor B': 75 }
  ];

  // 4. Trend Trajectory data
  const trendData = [
    { year: '2023', volume: 24, baseline: 20 },
    { year: '2024', volume: 48, baseline: 35 },
    { year: '2025', volume: 76, baseline: 52 },
    { year: '2026 (Proj)', volume: 110, baseline: 70 }
  ];

  // 5. Dynamic Pricing Comparison data in Indian Rupees (₹)
  const pricingData = generatePricingTiers(result.product.price);

  // 6. Scalability S-Curve data
  const scalabilityData = [
    { stage: 'MVP Stage', margin: 55, tam: 10 },
    { stage: 'Growth Stage', margin: 68, tam: 35 },
    { stage: 'Scale Stage', margin: 74, tam: 70 },
    { stage: 'Mature Stage', margin: 78, tam: 95 }
  ];

  // 7. Radar Execution Viability data
  const radarData = result.charts?.radarViability?.length
    ? result.charts.radarViability
    : [
        { subject: 'Market Pull', score: 89, benchmark: 65, fullMark: 100 },
        { subject: 'Differentiation', score: 86, benchmark: 60, fullMark: 100 },
        { subject: 'Customer Need', score: 82, benchmark: 55, fullMark: 100 },
        { subject: 'Pricing Power', score: 73, benchmark: 50, fullMark: 100 },
        { subject: 'Scalability', score: 86, benchmark: 62, fullMark: 100 },
        { subject: 'Execution Ease', score: 82, benchmark: 58, fullMark: 100 }
      ];

  const competitorsList = result.competitors?.length
    ? result.competitors.map((comp) => ({
        ...comp,
        price: formatRupee(comp.price || '₹999')
      }))
    : [
        {
          name: 'Incumbent Brand A',
          price: '₹1,999',
          keyFeature: 'Multi-compartment motorized features',
          strength: 'Established industrial distribution',
          weakness: 'High upfront cost and bulky footprint'
        },
        {
          name: 'Alternative Solution B',
          price: '₹799',
          keyFeature: 'Connected tracking software',
          strength: 'Lower price point',
          weakness: 'Manual intervention still required'
        },
        {
          name: 'Market Competitor C',
          price: '₹1,299',
          keyFeature: 'Optical sensor recognition',
          strength: 'Good brand recognition',
          weakness: 'Expensive proprietary replacement supplies'
        }
      ];

  const targetPriceFormatted = formatRupee(result.product.price || '₹499');

  const recommendationsList = [
    {
      num: '01',
      title: 'Strengthen Differentiation Moat',
      desc: 'Double down on automated convenience and transparent pricing to clearly outmaneuver legacy alternatives.'
    },
    {
      num: '02',
      title: 'Validate Pricing with Early Users',
      desc: `Test pre-orders and deposit commitments at ${targetPriceFormatted} before final manufacturing and launch ramp-up.`
    },
    {
      num: '03',
      title: 'Focus Launch on Highest-Intent Segment',
      desc: `Direct early acquisition exclusively toward ${result.product.target_audience || 'early adopter cohorts'} for concentrated organic viral coefficient.`
    },
    {
      num: '04',
      title: 'Start with a Focused MVP',
      desc: 'Strip secondary features to launch within 4–6 weeks and rapidly iterate based on active user feedback.'
    }
  ];

  return (
    <div
      id="detailed-report-container"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12"
    >
      {/* Top Report Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
              CONSUMERIQ VALIDATION REPORT
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
              {result.product.product_name || 'Product Idea'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Target Audience: <strong className="text-slate-700">{result.product.target_audience}</strong> • Target Price: <strong className="text-slate-700">{targetPriceFormatted}</strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-4 py-2 rounded-2xl text-sm font-black border ${getBadgeStyle(
                result.recommendation
              )}`}
            >
              {result.recommendation}
            </span>
            <div className="text-right">
              <div className="text-2xl font-black text-slate-900">
                {result.overallScore}
                <span className="text-xs font-bold text-slate-400">/100</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed">
          &ldquo;{result.explanation}&rdquo;
        </p>

        {/* Quick Report Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: MARKET DEMAND & SEARCH VELOCITY */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">1. Market Demand & Search Velocity</h2>
            <p className="text-xs text-slate-500 font-medium">
              Historical customer interest and 6-month projected demand trajectory.
            </p>
          </div>
          <span className="text-base font-black text-indigo-600">
            {result.metrics?.marketDemand?.score || 89}/100
          </span>
        </div>

        <div className="h-64 sm:h-72 w-full pt-4 min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={demandData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12px'
                }}
                formatter={(val: any) => [`${val}/100`, '']}
              />
              <Line
                type="monotone"
                dataKey="demand"
                name="Historical Demand Index"
                stroke="#4f46e5"
                strokeWidth={3}
                dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="projected"
                name="Projected Search Velocity"
                stroke="#a855f7"
                strokeWidth={2.5}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: '#a855f7' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 2: CUSTOMER DESIRABILITY */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">2. Customer Desirability & Intent</h2>
            <p className="text-xs text-slate-500 font-medium">
              Sentiment distribution across early target user interviews.
            </p>
          </div>
          <span className="text-base font-black text-pink-600">
            {result.metrics?.customerDesirability?.score || 82}/100
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center pt-2">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || SENTIMENT_COLORS[index % SENTIMENT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
              <span className="text-xs font-bold text-emerald-800 uppercase block mb-1">Pain Point Severity</span>
              <p className="text-xs sm:text-sm text-emerald-950 font-medium">
                {result.product.problem_solved || 'High frustration with existing solutions'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80">
              <span className="text-xs font-bold text-indigo-800 uppercase block mb-1">Target Persona Pull</span>
              <p className="text-xs sm:text-sm text-indigo-950 font-medium">
                {result.product.target_audience || 'Core demographic matches high readiness to buy'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: COMPETITIVE LANDSCAPE */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">3. Competitive Landscape & Comparison</h2>
            <p className="text-xs text-slate-500 font-medium">
              Multi-dimensional benchmark vs existing market incumbents.
            </p>
          </div>
          <span className="text-base font-black text-indigo-600">
            {result.metrics?.competitivePosition?.score || 86}/100
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={competitorBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="metric" stroke="#94a3b8" fontSize={10} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="Your Idea" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Competitor A" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Competitor B" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Competitors List Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {competitorsList.map((comp) => (
            <div key={comp.name} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-slate-900 truncate">{comp.name}</h4>
                <span className="text-xs font-bold text-indigo-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {comp.price}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 line-clamp-2">{comp.strength}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: MARKET TREND */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">4. Market Trend & Adoption Velocity</h2>
            <p className="text-xs text-slate-500 font-medium">
              Category volume momentum and macroeconomic tailwinds.
            </p>
          </div>
          <span className="text-base font-black text-amber-600">
            {result.metrics?.marketTrend?.score || 91}/100
          </span>
        </div>

        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Area
                type="monotone"
                dataKey="volume"
                name="Category Velocity"
                stroke="#f59e0b"
                fillOpacity={1}
                fill="url(#colorVolume)"
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 5: PRICING POTENTIAL */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">5. Pricing Potential & Willingness to Pay</h2>
            <p className="text-xs text-slate-500 font-medium">
              Price elasticity distribution across Indian Rupee (₹) market tiers.
            </p>
          </div>
          <span className="text-base font-black text-emerald-600">
            {result.metrics?.pricingPotential?.score || 73}/100
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {pricingData.map((item) => (
            <div
              key={item.tier}
              className={`p-4 rounded-2xl border ${
                item.tier.includes('Target')
                  ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-400/20'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <span className="text-xs font-bold text-slate-500 block mb-1">{item.tier}</span>
              <div className="text-2xl font-black text-slate-900">{item.price}</div>
              <span className="text-[11px] font-semibold text-emerald-700 block mt-1">
                {item.volume}% buyer willingness
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 6: SCALABILITY */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">6. Scalability & Expansion Capacity</h2>
            <p className="text-xs text-slate-500 font-medium">
              Gross margin multiplier across growth milestones.
            </p>
          </div>
          <span className="text-base font-black text-purple-600">
            {result.metrics?.scalability?.score || 86}/100
          </span>
        </div>

        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={scalabilityData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="stage" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Line
                type="monotone"
                dataKey="margin"
                name="Gross Margin %"
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 7: EXECUTION FEASIBILITY */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">7. Execution Feasibility & Viability Radar</h2>
            <p className="text-xs text-slate-500 font-medium">
              Multi-factor structural readiness index.
            </p>
          </div>
          <span className="text-base font-black text-teal-600">
            {result.metrics?.executionFeasibility?.score || 82}/100
          </span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={10} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" fontSize={9} />
              <Radar name="Your Idea" dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.35} />
              <Radar name="Benchmark" dataKey="benchmark" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.15} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CONSUMERIQ RECOMMENDATIONS */}
      <div className="space-y-4 pt-4">
        <div>
          <span className="text-xs font-black tracking-widest text-indigo-600 uppercase">
            ACTIONABLE ROADMAP
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            CONSUMERIQ RECOMMENDATIONS
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {recommendationsList.map((rec) => (
            <div
              key={rec.num}
              className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <span className="text-xl sm:text-2xl font-black text-indigo-600">{rec.num}</span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">{rec.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                  {rec.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ONLY ONE PRIMARY ACTION BUTTON: Try Another Idea */}
      <div className="text-center pt-8 pb-12">
        <button
          id="btn-try-another-idea"
          onClick={onResetAndAnalyzeAnother}
          className="group inline-flex items-center justify-center gap-3 px-9 py-4.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-base sm:text-lg shadow-xl shadow-indigo-600/25 hover:shadow-indigo-600/35 transition-all duration-200 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5 transition-transform group-hover:-rotate-45" />
          <span>Try Another Idea</span>
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
};
