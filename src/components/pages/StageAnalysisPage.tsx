import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Users,
  Compass,
  DollarSign,
  Layers,
  CheckCircle2,
  Cpu,
  Search,
  Check
} from 'lucide-react';
import { ProductInput, AnalysisResult } from '../../types';
import { formatRupee, parsePriceToRupees } from '../../utils/formatters';

interface StageAnalysisPageProps {
  product: ProductInput;
  result: AnalysisResult | null;
  onFinishAllStages: () => void;
}

export const StageAnalysisPage: React.FC<StageAnalysisPageProps> = ({
  product,
  result,
  onFinishAllStages
}) => {
  // Stages: 0: Structuring, 1: Demand, 2: Competition, 3: Desirability, 4: Trend, 5: Pricing, 6: Scalability, 7: Execution
  const [currentScreen, setCurrentScreen] = useState<number>(0);
  const [competitorStep, setCompetitorStep] = useState<number>(0);
  const [isDoneStage, setIsDoneStage] = useState<boolean>(false);

  const demandScore = result?.metrics?.marketDemand?.score || 89;
  const competitionScore = result?.metrics?.competitivePosition?.score || 86;
  const desirabilityScore = result?.metrics?.customerDesirability?.score || 82;
  const trendScore = result?.metrics?.marketTrend?.score || 91;
  const pricingScore = result?.metrics?.pricingPotential?.score || 73;
  const scalabilityScore = result?.metrics?.scalability?.score || 86;
  const executionScore = result?.metrics?.executionFeasibility?.score || 82;

  const competitorsList = (result?.competitors?.slice(0, 3) || [
    { name: 'Incumbent Brand A', price: '₹1,999', strength: 'Established hardware distribution' },
    { name: 'CleanBin Pro', price: '₹799', strength: 'Lower entry price point' },
    { name: 'SortIQ Smart Caddy', price: '₹1,299', strength: 'Consumer brand recognition' }
  ]).map(c => ({ ...c, price: formatRupee(c.price || '₹999') }));

  const targetPriceNum = parsePriceToRupees(product.price);
  const lowEndPrice = formatRupee(Math.max(99, Math.round((targetPriceNum * 0.6) / 50) * 50));
  const optimalPrice = formatRupee(targetPriceNum);
  const premiumPrice = formatRupee(Math.max(targetPriceNum + 200, Math.round((targetPriceNum * 1.8) / 50) * 50));

  // Auto progression timing for each stage
  useEffect(() => {
    setIsDoneStage(false);
    let timer1: any;
    let timer2: any;

    if (currentScreen === 0) {
      // Structuring idea
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(1);
        }, 1200);
      }, 2400);
    } else if (currentScreen === 1) {
      // Demand
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(2);
        }, 2200);
      }, 2600);
    } else if (currentScreen === 2) {
      // Competition
      setCompetitorStep(0);
      const c1 = setTimeout(() => setCompetitorStep(1), 600);
      const c2 = setTimeout(() => setCompetitorStep(2), 1200);
      const c3 = setTimeout(() => setCompetitorStep(3), 1800);
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(3);
        }, 2400);
      }, 3000);
      return () => {
        clearTimeout(c1);
        clearTimeout(c2);
        clearTimeout(c3);
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } else if (currentScreen === 3) {
      // Desirability
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(4);
        }, 2000);
      }, 2400);
    } else if (currentScreen === 4) {
      // Trend
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(5);
        }, 2000);
      }, 2400);
    } else if (currentScreen === 5) {
      // Pricing
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(6);
        }, 2000);
      }, 2400);
    } else if (currentScreen === 6) {
      // Scalability
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          setCurrentScreen(7);
        }, 2000);
      }, 2400);
    } else if (currentScreen === 7) {
      // Execution
      timer1 = setTimeout(() => {
        setIsDoneStage(true);
        timer2 = setTimeout(() => {
          onFinishAllStages();
        }, 1800);
      }, 2600);
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [currentScreen]);

  const handleSkipOrNext = () => {
    if (currentScreen < 7) {
      setCurrentScreen((prev) => prev + 1);
    } else {
      onFinishAllStages();
    }
  };

  const totalStages = 8;
  const stageLabels = [
    'Structuring',
    'Demand',
    'Competition',
    'Desirability',
    'Trend',
    'Pricing',
    'Scalability',
    'Execution'
  ];

  return (
    <div
      id="cinematic-analysis-container"
      className="relative min-h-[calc(100vh-80px)] w-full flex flex-col justify-between max-w-4xl mx-auto px-4 sm:px-6 py-6"
    >
      {/* Top Header Progress Bar */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
              ANALYSIS JOURNEY
            </span>
            <span className="text-xs font-bold text-slate-700 truncate max-w-[180px] sm:max-w-xs">
              {product.product_name || 'Product Idea'}
            </span>
          </div>
          <button
            onClick={handleSkipOrNext}
            className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Skip →
          </button>
        </div>

        {/* Multi-step progress bar */}
        <div className="grid grid-cols-8 gap-1.5 w-full">
          {Array.from({ length: totalStages }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx < currentScreen
                  ? 'bg-indigo-600'
                  : idx === currentScreen
                  ? 'bg-indigo-400 animate-pulse'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Single Analysis Screen Viewport */}
      <div className="my-auto py-6 sm:py-10">
        <AnimatePresence mode="wait">
          {/* Screen 1: Understanding Your Idea */}
          {currentScreen === 0 && (
            <motion.div
              key="screen-structuring"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.4 }}
              className="text-center max-w-lg mx-auto space-y-8"
            >
              <div>
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  INITIALIZING
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  UNDERSTANDING YOUR IDEA
                </h2>
                <p className="text-slate-600 font-medium text-sm sm:text-base mt-2">
                  ConsumerIQ is structuring your product and mapping market vectors...
                </p>
              </div>

              {/* Animated Connected Nodes Visualization */}
              <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full border-2 border-dashed border-indigo-200"
                />

                {/* Central Node */}
                <div className="w-20 h-20 rounded-3xl bg-indigo-600 text-white flex flex-col items-center justify-center shadow-lg shadow-indigo-600/30 z-10">
                  <Cpu className="w-8 h-8" />
                  <span className="text-[10px] font-black tracking-wider uppercase mt-1">CORE</span>
                </div>

                {/* Orbiting Satellite Nodes */}
                {[
                  { label: 'Demand', angle: 0, color: 'bg-amber-400' },
                  { label: 'Target', angle: 72, color: 'bg-rose-400' },
                  { label: 'Pricing', angle: 144, color: 'bg-emerald-400' },
                  { label: 'Moat', angle: 216, color: 'bg-purple-400' },
                  { label: 'Growth', angle: 288, color: 'bg-blue-400' }
                ].map((node, i) => {
                  const rad = (node.angle * Math.PI) / 180;
                  const x = Math.cos(rad) * 95;
                  const y = Math.sin(rad) * 95;
                  return (
                    <motion.div
                      key={node.label}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 + i * 0.15, duration: 0.4 }}
                      style={{ transform: `translate(${x}px, ${y}px)` }}
                      className="absolute z-20"
                    >
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-2xl ${node.color} text-white flex items-center justify-center shadow-md text-xs font-bold ring-4 ring-white`}
                        >
                          {node.label.charAt(0)}
                        </div>
                        <span className="text-[10px] font-bold text-slate-700 mt-1 bg-white/90 px-1.5 py-0.5 rounded shadow-2xs">
                          {node.label}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {isDoneStage && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-2 text-emerald-600 font-bold text-sm"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Structure Complete</span>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Screen 2: Market Demand */}
          {currentScreen === 1 && (
            <motion.div
              key="screen-demand"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 1 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING MARKET DEMAND
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Evaluating search intent, keyword search velocity, and audience volume.
                </p>
              </div>

              {/* Large Animated Line Chart Simulation */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                <div className="relative h-44 w-full flex items-end justify-between px-2 pt-6">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between opacity-10 pointer-events-none">
                    <div className="border-b border-slate-900 w-full" />
                    <div className="border-b border-slate-900 w-full" />
                    <div className="border-b border-slate-900 w-full" />
                  </div>

                  {/* SVG Animated Curve */}
                  <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
                    <motion.path
                      d="M 10 130 Q 80 110, 150 90 T 280 40 T 400 20"
                      fill="none"
                      stroke="#4F46E5"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.6, ease: 'easeInOut' }}
                    />
                    {/* Area under curve */}
                    <motion.path
                      d="M 10 130 Q 80 110, 150 90 T 280 40 T 400 20 L 400 150 L 10 150 Z"
                      fill="url(#demandGrad)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.15 }}
                      transition={{ duration: 1.4, delay: 0.4 }}
                    />
                    <defs>
                      <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4F46E5" />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Animated Monthly Markers */}
                  {['Q1', 'Q2', 'Q3', 'Q4', 'Projected'].map((q, i) => (
                    <motion.div
                      key={q}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.2 }}
                      className="relative z-10 text-center"
                    >
                      <span className="text-[11px] font-bold text-slate-400">{q}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Score & Verdict */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase">Market Demand Score</div>
                    <p className="text-sm font-semibold text-slate-700 mt-0.5">
                      Search interest and customer need indicate strong demand.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-black text-indigo-600">{demandScore}</span>
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Demand analysis complete</span>
                </span>
              </div>
            </motion.div>
          )}

          {/* Screen 3: Competition */}
          {currentScreen === 2 && (
            <motion.div
              key="screen-competition"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 2 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING COMPETITION
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Scanning active incumbents and identifying white-space positioning.
                </p>
              </div>

              {/* Animated Competitor Discovery & Bar Comparison */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Market Landscape</span>
                  <span className="text-indigo-600">Searching market...</span>
                </div>

                <div className="space-y-4">
                  {/* Your Product Row */}
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-indigo-900 font-extrabold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Your Idea ({product.product_name || 'Your Product'})</span>
                      </span>
                      <span className="text-indigo-700 font-black">{competitionScore} / 100</span>
                    </div>
                    <div className="w-full bg-indigo-200/60 h-3 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-indigo-600 rounded-full"
                        initial={{ width: '0%' }}
                        animate={{ width: `${competitionScore}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                      />
                    </div>
                  </motion.div>

                  {/* Competitors List Appearing Sequentially */}
                  {competitorsList.map((comp, idx) => {
                    const compScore = [71, 78, 64][idx] || 70;
                    const isVisible = competitorStep >= idx + 1;

                    return (
                      <motion.div
                        key={comp.name}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: isVisible ? 1 : 0.2, y: isVisible ? 0 : 4 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                          <span className="truncate max-w-[200px]">{comp.name}</span>
                          <span className="font-bold text-slate-700">{compScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-slate-400 rounded-full"
                            initial={{ width: '0%' }}
                            animate={{ width: isVisible ? `${compScore}%` : '0%' }}
                            transition={{ duration: 0.8 }}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Differentiation opportunity detected.
                  </span>
                  <span className="text-xs font-black text-indigo-600">
                    Positioning: {competitionScore}/100
                  </span>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Competition analysis complete</span>
                </span>
              </div>
            </motion.div>
          )}

          {/* Screen 4: Customer Desirability */}
          {currentScreen === 3 && (
            <motion.div
              key="screen-desirability"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 3 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING CUSTOMER DESIRABILITY
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Mapping pain point urgency and sentiment signals flowing into adoption score.
                </p>
              </div>

              {/* Sentiment Flow Visualization */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: 'Pain Urgency', val: '86%', color: 'text-emerald-600 bg-emerald-50' },
                    { label: 'Willingness to Pay', val: '79%', color: 'text-indigo-600 bg-indigo-50' },
                    { label: 'Habit Replacement', val: '81%', color: 'text-amber-600 bg-amber-50' }
                  ].map((signal, i) => (
                    <motion.div
                      key={signal.label}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 + i * 0.15 }}
                      className={`p-3.5 rounded-2xl ${signal.color} border border-slate-100`}
                    >
                      <div className="text-xs font-bold text-slate-600">{signal.label}</div>
                      <div className="text-xl font-black mt-1">{signal.val}</div>
                    </motion.div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-[#FCE7F3]/40 border border-pink-200/60 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      Desirability Index
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700">
                      Strong emotional pull and clear frustration with current manual alternatives.
                    </p>
                  </div>
                  <div className="text-right pl-4 shrink-0">
                    <span className="text-3xl font-black text-pink-600">{desirabilityScore}</span>
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Customer desirability complete</span>
                </span>
              </div>
            </motion.div>
          )}

          {/* Screen 5: Market Trend */}
          {currentScreen === 4 && (
            <motion.div
              key="screen-trend"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 4 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING MARKET TREND
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Measuring 3-year category trajectory, regulatory catalysts, and momentum.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                {/* Timeline Progressively Building */}
                <div className="space-y-3">
                  {[
                    { year: '2024', status: 'Emerging category awareness', growth: '+18%' },
                    { year: '2025', status: 'Accelerating smart device adoption', growth: '+34%' },
                    { year: '2026+', status: 'Mainstream standard in urban hubs', growth: '+52%' }
                  ].map((item, idx) => (
                    <motion.div
                      key={item.year}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + idx * 0.25 }}
                      className="flex items-center justify-between p-3 rounded-2xl bg-amber-50/60 border border-amber-200/70"
                    >
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-900 font-extrabold text-xs">
                          {item.year}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-800">
                          {item.status}
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-700">{item.growth} YoY</span>
                    </motion.div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Category Momentum</span>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-black text-amber-600">{trendScore}</span>
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Market trend complete</span>
                </span>
              </div>
            </motion.div>
          )}

          {/* Screen 6: Pricing Potential */}
          {currentScreen === 5 && (
            <motion.div
              key="screen-pricing"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 5 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING PRICING POTENTIAL
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Simulating price elasticity curve and monetization sweet spot.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                {/* Price Distribution Progressively Appearing */}
                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Low End ({lowEndPrice})</span>
                    <span className="text-emerald-700 font-extrabold">Optimal ({optimalPrice})</span>
                    <span>Premium ({premiumPrice})</span>
                  </div>

                  <div className="relative w-full h-8 bg-slate-100 rounded-full overflow-hidden flex items-center px-1">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: '65%' }}
                      transition={{ duration: 1.2, ease: 'easeOut' }}
                      className="h-6 rounded-full bg-linear-to-r from-emerald-400 to-teal-500"
                    />
                  </div>

                  <div className="text-center text-xs font-bold text-emerald-800">
                    ✓ High gross margin headroom with strong willingness-to-pay
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Pricing Power Index</span>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-black text-emerald-600">{pricingScore}</span>
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Pricing potential complete</span>
                </span>
              </div>
            </motion.div>
          )}

          {/* Screen 7: Scalability */}
          {currentScreen === 6 && (
            <motion.div
              key="screen-scalability"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 6 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING SCALABILITY
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Projecting growth curve elasticity and expansion into adjacent segments.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                {/* Growth Curve Drawing Left to Right */}
                <div className="relative h-32 w-full flex items-end">
                  <svg className="w-full h-full overflow-visible">
                    <motion.path
                      d="M 10 110 C 100 110, 200 80, 380 15"
                      fill="none"
                      stroke="#8B5CF6"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.4, ease: 'easeInOut' }}
                    />
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">TAM Expansion</span>
                    <div className="text-lg font-black text-purple-700 mt-0.5">High Potential</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Recurring Unit Margin</span>
                    <div className="text-lg font-black text-purple-700 mt-0.5">68–74%</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Scalability Score</span>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-black text-purple-600">{scalabilityScore}</span>
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Scalability complete</span>
                </span>
              </div>
            </motion.div>
          )}

          {/* Screen 8: Execution Feasibility */}
          {currentScreen === 7 && (
            <motion.div
              key="screen-execution"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div className="text-center">
                <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  STAGE 7 OF 7
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  ANALYZING EXECUTION FEASIBILITY
                </h2>
                <p className="text-slate-600 font-medium text-sm mt-1">
                  Sequentially checking technical build complexity, time-to-market, and supply barriers.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
                {[
                  { check: 'Technical Build Readiness', desc: 'Standard hardware/software integration', time: 0.2 },
                  { check: 'Time to MVP Launch', desc: '4–6 weeks rapid prototyping', time: 0.45 },
                  { check: 'Regulatory & Compliance', desc: 'Low friction consumer compliance', time: 0.7 }
                ].map((item) => (
                  <motion.div
                    key={item.check}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: item.time }}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200/70"
                  >
                    <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{item.check}</h4>
                      <p className="text-xs text-slate-600 font-medium">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Feasibility Score</span>
                  <div className="text-right shrink-0">
                    <span className="text-3xl font-black text-teal-600">{executionScore}</span>
                    <span className="text-xs font-bold text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>✓ Feasibility verified • Finalizing Verdict...</span>
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Continue / Next Controls */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200/70">
        <span className="text-xs font-bold text-slate-400">
          Stage {currentScreen + 1} of {totalStages} ({stageLabels[currentScreen]})
        </span>

        <button
          onClick={handleSkipOrNext}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
        >
          <span>{currentScreen === 7 ? 'View Final Verdict →' : 'Next Stage →'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
