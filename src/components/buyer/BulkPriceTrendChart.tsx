import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceArea,
  ReferenceLine,
} from 'recharts';
import { MOCK_LISTINGS } from '../../data/mockListings';
import { calculateExpiryScore, formatCurrency } from '../../lib/urgency';
import {
  TrendingDown,
  Clock,
  Sparkles,
  AlertTriangle,
  Zap,
  CheckCircle2,
  Info,
  Calendar,
  Layers,
} from 'lucide-react';

export type CategoryFilter = 'all' | 'snacks' | 'grocery' | 'beverages' | 'pharma' | 'personal-care' | 'electronics';

interface DataPoint {
  daysLeft: number;
  label: string;
  mrpPercent: number;
  askingPricePercent: number;
  flashPricePercent: number;
  stockAvailability: number;
  averageAskingPriceInr: number;
  averageFlashPriceInr: number;
  averageMrpInr: number;
  stageName: string;
  recommendation: string;
}

export const BulkPriceTrendChart: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [viewMetric, setViewMetric] = useState<'percent' | 'inr'>('percent');

  // Compute category-specific base pricing
  const categoryStats = useMemo(() => {
    let filtered = MOCK_LISTINGS;
    if (selectedCategory !== 'all') {
      filtered = MOCK_LISTINGS.filter((item) => item.category === selectedCategory);
    }

    const avgMrp = filtered.reduce((acc, curr) => acc + curr.mrp, 0) / (filtered.length || 1);
    return {
      count: filtered.length,
      avgMrp: Math.round(avgMrp),
    };
  }, [selectedCategory]);

  // Generate realistic decay curve from 90 days down to 0 days before expiration
  const chartData: DataPoint[] = useMemo(() => {
    const baseMrp = categoryStats.avgMrp || 500;

    const timelineMilestones = [
      { days: 90, label: '90d out', askPct: 75, flashPct: 62, stock: 98, stage: 'Buffer Phase', rec: 'High stock, moderate discount (25% off)' },
      { days: 60, label: '60d out', askPct: 68, flashPct: 55, stock: 92, stage: 'Buffer Phase', rec: 'Normal procurement window (32% off)' },
      { days: 45, label: '45d out', askPct: 58, flashPct: 46, stock: 84, stage: 'Markdown Phase', rec: 'First distributor markdowns initiated' },
      { days: 30, label: '30d out', askPct: 48, flashPct: 38, stock: 75, stage: 'Markdown Phase', rec: 'Volume discounts begin kicking in' },
      { days: 20, label: '20d out', askPct: 42, flashPct: 32, stock: 64, stage: 'Clearance Phase', rec: 'Sellers liquidating to protect cash' },
      { days: 14, label: '14d out', askPct: 35, flashPct: 26, stock: 52, stage: 'Clearance Phase', rec: 'Deep discounts active (65% off)' },
      { days: 7, label: '7d out', askPct: 28, flashPct: 20, stock: 38, stage: 'OPTIMAL SWEET SPOT', rec: 'Best value! 72% discount with remaining sell-through buffer' },
      { days: 5, label: '5d out', askPct: 25, flashPct: 18, stock: 29, stage: 'OPTIMAL SWEET SPOT', rec: 'Peak clearance discount! Highest margin for quick resale' },
      { days: 3, label: '3d out', askPct: 22, flashPct: 15, stock: 20, stage: 'OPTIMAL SWEET SPOT', rec: 'Maximum savings (78% off), but inventory running out fast' },
      { days: 1, label: '1d out', askPct: 18, flashPct: 12, stock: 9, stage: 'Flash Rush', rec: 'Final liquidation rush! High stockout risk (88% sold)' },
      { days: 0, label: 'Today (0d)', askPct: 15, flashPct: 10, stock: 3, stage: 'Expired / Dump', rec: 'Zero runway left. Unsold stock faces write-off' },
    ];

    return timelineMilestones.map((m) => ({
      daysLeft: m.days,
      label: m.label,
      mrpPercent: 100,
      askingPricePercent: m.askPct,
      flashPricePercent: m.flashPct,
      stockAvailability: m.stock,
      averageMrpInr: baseMrp,
      averageAskingPriceInr: Math.round((baseMrp * m.askPct) / 100),
      averageFlashPriceInr: Math.round((baseMrp * m.flashPct) / 100),
      stageName: m.stage,
      recommendation: m.rec,
    }));
  }, [categoryStats.avgMrp]);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: DataPoint = payload[0].payload;
      return (
        <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-xl border border-slate-800 text-xs max-w-xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-black text-amber-400">{data.label}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#6d28d9] text-white">
              {data.stageName}
            </span>
          </div>

          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between text-slate-400">
              <span>Catalog MRP:</span>
              <span className="line-through">{formatCurrency(data.averageMrpInr)} (100%)</span>
            </div>
            <div className="flex justify-between text-emerald-400 font-bold">
              <span>Standard Asking Price:</span>
              <span>{formatCurrency(data.averageAskingPriceInr)} ({data.askingPricePercent}%)</span>
            </div>
            <div className="flex justify-between text-rose-400 font-black">
              <span>19:00 IST Flash Price:</span>
              <span>{formatCurrency(data.averageFlashPriceInr)} ({data.flashPricePercent}%)</span>
            </div>
            <div className="flex justify-between text-sky-400">
              <span>Remaining Stock:</span>
              <span>{data.stockAvailability}% Lots In Stock</span>
            </div>
          </div>

          <div className="pt-1.5 border-t border-slate-800 text-[11px] text-slate-300 font-sans leading-tight">
            <strong className="text-amber-300 block mb-0.5">Buyer Guidance:</strong>
            {data.recommendation}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-6">
      {/* Header & Description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-[#6d28d9] border border-purple-200">
              Buyer Procurement Intelligence
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Recharts Analytics Engine
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Near-Expiry Price Decay & Optimal Buy Window
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 max-w-2xl">
            Analyze historical price markdown trajectories against shelf life days to time bulk procurement at the deepest discounts before inventory stockouts.
          </p>
        </div>

        {/* View Mode & Category Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Unit Toggle */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setViewMetric('percent')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMetric === 'percent'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              % of MRP
            </button>
            <button
              onClick={() => setViewMetric('inr')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMetric === 'inr'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Price in ₹
            </button>
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as CategoryFilter)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#6d28d9]/20"
          >
            <option value="all">All Sectors ({MOCK_LISTINGS.length} lots)</option>
            <option value="snacks">Snacks & Munchies</option>
            <option value="grocery">Grocery & Staples</option>
            <option value="beverages">Drinks & Beverages</option>
            <option value="pharma">Pharma & Wellness</option>
            <option value="personal-care">Personal Care</option>
            <option value="electronics">Electronics & Tech</option>
          </select>
        </div>
      </div>

      {/* 4 Quick Insight KPI Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-purple-50/70 rounded-2xl border border-purple-100 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#6d28d9] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Optimal Buy Window</span>
            <span className="text-sm sm:text-base font-black text-slate-900 block mt-0.5">3 – 7 Days Left</span>
            <span className="text-[10px] text-[#6d28d9] font-semibold">Max savings + safe runway</span>
          </div>
        </div>

        <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <TrendingDown className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Peak Markdown</span>
            <span className="text-sm sm:text-base font-black text-emerald-800 block mt-0.5">75% – 85% Below MRP</span>
            <span className="text-[10px] text-emerald-700 font-semibold">Unlocks on near-expiry lots</span>
          </div>
        </div>

        <div className="p-3.5 bg-rose-50/70 rounded-2xl border border-rose-100 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">19:00 IST Flash Impact</span>
            <span className="text-sm sm:text-base font-black text-rose-800 block mt-0.5">+22% Extra Discount</span>
            <span className="text-[10px] text-rose-700 font-semibold">Active 1 hour daily</span>
          </div>
        </div>

        <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Stockout Risk at &lt;2d</span>
            <span className="text-sm sm:text-base font-black text-amber-900 block mt-0.5">85% Sold Out</span>
            <span className="text-[10px] text-amber-700 font-semibold">Don't wait until day 0</span>
          </div>
        </div>
      </div>

      {/* Main Recharts Area Chart */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span className="font-semibold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#6d28d9]" />
            <span>X-Axis: Days Remaining Before Expiry (Left-to-Right Countdown)</span>
          </span>
          <span className="font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
            Highlighted Purple Band = Recommended Purchase Window (3–7 Days)
          </span>
        </div>

        <div className="w-full h-80 sm:h-96 bg-slate-50/60 rounded-3xl p-3 border border-slate-100">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
              <defs>
                {/* Purple Gradient for Standard Asking Price */}
                <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6d28d9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6d28d9" stopOpacity={0.0} />
                </linearGradient>
                {/* Rose Gradient for Flash Price */}
                <linearGradient id="roseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0.0} />
                </linearGradient>
                {/* Cyan Gradient for Stock Availability */}
                <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              
              <XAxis
                dataKey="label"
                stroke="#64748b"
                tick={{ fontSize: 11, fontWeight: 600 }}
                tickMargin={8}
              />
              
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 11, fontWeight: 600 }}
                unit={viewMetric === 'percent' ? '%' : '₹'}
                domain={[0, viewMetric === 'percent' ? 105 : 'auto']}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="circle" />

              {/* Shaded Sweet Spot Range: 7 days to 3 days */}
              <ReferenceArea
                x1="7d out"
                x2="3d out"
                stroke="#6d28d9"
                strokeOpacity={0.4}
                fill="#ede9fe"
                fillOpacity={0.5}
                label={{
                  value: '★ SWEET SPOT: Max Margin / Safe Runway',
                  position: 'insideTop',
                  fill: '#6d28d9',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              />

              {/* Reference threshold at 50% MRP */}
              <ReferenceLine
                y={viewMetric === 'percent' ? 50 : Math.round(categoryStats.avgMrp * 0.5)}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                label={{ value: '50% MRP Floor', fill: '#d97706', fontSize: 10, position: 'right' }}
              />

              {/* Catalog Reference Line (100% MRP) */}
              <Line
                type="monotone"
                dataKey={viewMetric === 'percent' ? 'mrpPercent' : 'averageMrpInr'}
                name={viewMetric === 'percent' ? 'Original MRP (100%)' : 'Original MRP (₹)'}
                stroke="#94a3b8"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
              />

              {/* Remaining Stock Availability Area */}
              <Area
                type="monotone"
                dataKey="stockAvailability"
                name="Stock Remaining in Market (%)"
                stroke="#0284c7"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#cyanGradient)"
              />

              {/* Standard Asking Clearance Price Area */}
              <Area
                type="monotone"
                dataKey={viewMetric === 'percent' ? 'askingPricePercent' : 'averageAskingPriceInr'}
                name={viewMetric === 'percent' ? 'Asking Price (% of MRP)' : 'Asking Price (₹)'}
                stroke="#6d28d9"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#purpleGradient)"
              />

              {/* 19:00 IST Flash Liquidation Line */}
              <Line
                type="monotone"
                dataKey={viewMetric === 'percent' ? 'flashPricePercent' : 'averageFlashPriceInr'}
                name={viewMetric === 'percent' ? '19:00 IST Flash Rate (%)' : '19:00 IST Flash Rate (₹)'}
                stroke="#e11d48"
                strokeWidth={3}
                dot={{ r: 4, fill: '#e11d48' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Practical Action Guide for Bulk Buyers */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
        <div className="flex items-center gap-2 font-black text-slate-900">
          <Sparkles className="w-4 h-4 text-[#6d28d9]" />
          <span>Strategic Takeaways for Institutional & Bulk Buyers:</span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-[11px] leading-relaxed">
          <li className="bg-white p-2.5 rounded-xl border border-slate-200">
            <strong className="text-slate-900 block">1. Avoid Buying Too Early (&gt;45 Days):</strong>
            Distributor asking prices stay near 60-75% of MRP. Hold procurement unless batch quantity is extremely scarce.
          </li>
          <li className="bg-white p-2.5 rounded-xl border border-slate-200">
            <strong className="text-[#6d28d9] block">2. Lock in at 3–7 Days (Peak Profit):</strong>
            Clearance rates collapse to 20-28% of MRP. This allows 3-4x markup for quick-serve outlets, discount marts, and institutional canteens.
          </li>
          <li className="bg-white p-2.5 rounded-xl border border-slate-200">
            <strong className="text-rose-600 block">3. Capitalize on 19:00 IST Flash Window:</strong>
            Sellers activate mandatory flash pricing (extra 15-25% markdown). Queue enquiries at 18:55 IST to secure lots.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default BulkPriceTrendChart;
