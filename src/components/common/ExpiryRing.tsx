import React from 'react';
import { calculateExpiryScore } from '../../lib/urgency';

export interface ExpiryRingProps {
  expiryDate: string;
  shelfLifeDays: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

/**
 * ExpiryRing Component
 * Computes dynamic expiry score: days_left / shelf_life_days
 * >0.5 green, 0.2-0.5 amber, <0.2 red. Shows "Expired" when <= 0.
 */
export const ExpiryRing: React.FC<ExpiryRingProps> = ({
  expiryDate,
  shelfLifeDays,
  size = 'md',
  showDetails = false,
}) => {
  const { daysLeft, score, urgency, colorHex, badgeLabel, percentageText } = calculateExpiryScore(
    expiryDate,
    shelfLifeDays
  );

  const isExpired = daysLeft <= 0;

  const config = {
    xs: { dim: 36, stroke: 3.5, r: 14, text: 'text-[9px]', sub: 'text-[7px]' },
    sm: { dim: 46, stroke: 4.5, r: 18, text: 'text-[10px]', sub: 'text-[8px]' },
    md: { dim: 60, stroke: 5.5, r: 24, text: 'text-xs', sub: 'text-[9px]' },
    lg: { dim: 88, stroke: 7, r: 36, text: 'text-sm font-black', sub: 'text-[10px]' },
  }[size];

  const circumference = 2 * Math.PI * config.r;
  const clampedScore = isExpired ? 0 : Math.max(0, Math.min(1, score));
  const strokeDashoffset = circumference - clampedScore * circumference;

  const bgStroke = isExpired
    ? 'stroke-rose-100'
    : urgency === 'green'
    ? 'stroke-emerald-100'
    : urgency === 'amber'
    ? 'stroke-amber-100'
    : 'stroke-rose-100';

  const badgeBg = isExpired
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : urgency === 'green'
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : urgency === 'amber'
    ? 'bg-amber-50 text-amber-700 border-amber-200'
    : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div
      className="inline-flex items-center gap-2"
      aria-label={`Expiry Health: ${isExpired ? 'Expired' : `${daysLeft} days remaining (${percentageText} shelf life)`}`}
    >
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: config.dim, height: config.dim }}
      >
        <svg
          className="transform -rotate-90"
          width={config.dim}
          height={config.dim}
        >
          {/* Background Track */}
          <circle
            cx={config.dim / 2}
            cy={config.dim / 2}
            r={config.r}
            className={`fill-none ${bgStroke}`}
            strokeWidth={config.stroke}
          />
          {/* Progress Arc */}
          <circle
            cx={config.dim / 2}
            cy={config.dim / 2}
            r={config.r}
            className="fill-none transition-all duration-500 ease-out"
            stroke={isExpired ? '#e11d48' : colorHex}
            strokeWidth={config.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
          {isExpired ? (
            <span className="text-[8px] font-black uppercase text-rose-600 tracking-tight">Exp</span>
          ) : (
            <>
              <span className={`font-black text-slate-800 ${config.text}`}>
                {daysLeft}d
              </span>
              {size !== 'xs' && (
                <span className={`font-semibold text-slate-400 uppercase tracking-tighter ${config.sub}`}>
                  left
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="flex flex-col">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider w-fit ${badgeBg}`}>
            {isExpired ? 'Expired Stock' : badgeLabel}
          </span>
          <p className="text-xs text-slate-600 mt-1 font-medium">
            {isExpired ? (
              <span className="text-rose-600 font-bold">Expired today</span>
            ) : (
              <>
                <strong className="text-slate-900">{daysLeft} days</strong> of {shelfLifeDays}d total shelf life
              </>
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export default ExpiryRing;
