import React, { useState } from 'react';
import { ClearanceRecommendation } from '../../types';
import { Zap, Tag, Boxes, TrendingUp, Check, X } from 'lucide-react';

export interface RecommendationCardProps {
  recommendation: ClearanceRecommendation;
  onAccept?: (id: string) => void;
  onSkip?: (id: string) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onAccept,
  onSkip,
}) => {
  const [status, setStatus] = useState<'idle' | 'accepted' | 'skipped'>('idle');

  const { strategy, listingTitle, reason, discountSuggested, projectedRecovery } =
    recommendation;

  const iconConfig = {
    'Flash Sale': { icon: Zap, bg: 'bg-rose-50 text-rose-600', badge: 'Flash Sale (19:00 IST)' },
    'Price Drop': { icon: Tag, bg: 'bg-amber-50 text-amber-600', badge: 'Fast Price Drop' },
    'Bundle Offer': { icon: Boxes, bg: 'bg-purple-50 text-[#6d28d9]', badge: 'Combo Lot Bundle' },
    'Wholesale Bulk': { icon: TrendingUp, bg: 'bg-emerald-50 text-emerald-600', badge: 'B2B Wholesale Tier' },
  }[strategy];

  const Icon = iconConfig.icon;

  if (status === 'accepted') {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs font-bold text-emerald-800 flex items-center justify-between">
        <span>✓ Strategy accepted! Plan updated for {listingTitle}.</span>
      </div>
    );
  }

  if (status === 'skipped') {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconConfig.bg}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              AI Liquidation Engine
            </span>
            <span className="text-xs font-black text-slate-900">{iconConfig.badge}</span>
          </div>
        </div>

        <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
          -{discountSuggested}% Markdown
        </span>
      </div>

      {/* Title & Reason */}
      <div>
        <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{listingTitle}</h4>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{reason}</p>
      </div>

      {/* Recovery stats */}
      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
        <span className="text-slate-400 font-medium">Est. Capital Recovered:</span>
        <span className="font-black text-slate-900">₹{projectedRecovery.toLocaleString()}</span>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => {
            setStatus('accepted');
            onAccept?.(recommendation.id);
          }}
          className="tap-target flex-1 py-2 bg-[#6d28d9] hover:bg-[#5b21b6] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Accept</span>
        </button>
        <button
          onClick={() => {
            setStatus('skipped');
            onSkip?.(recommendation.id);
          }}
          className="tap-target px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Skip</span>
        </button>
      </div>
    </div>
  );
};

export default RecommendationCard;
