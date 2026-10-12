import React from 'react';
import { calculateExpiryScore } from '../../lib/urgency';

interface ExpiryScoreRingProps {
  expiryDate: string;
  shelfLifeDays: number;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export const ExpiryScoreRing: React.FC<ExpiryScoreRingProps> = ({
  expiryDate,
  shelfLifeDays,
  size = 'md',
  showDetails = false,
}) => {
  const result = calculateExpiryScore(expiryDate, shelfLifeDays);
  const { daysLeft, score, urgency, colorHex, badgeLabel, percentageText } = result;

  // Sizing configurations
  const dimensions = {
    sm: { dimension: 44, strokeWidth: 4, radius: 18, fontSize: 'text-[10px]', daysSize: 'text-[9px]' },
    md: { dimension: 64, strokeWidth: 5.5, radius: 26, fontSize: 'text-xs', daysSize: 'text-[10px]' },
    lg: { dimension: 96, strokeWidth: 8, radius: 38, fontSize: 'text-base', daysSize: 'text-xs' },
  }[size];

  const circumference = 2 * Math.PI * dimensions.radius;
  // Score percentage clamped between 0 and 1 for ring stroke
  const strokeRatio = Math.max(0, Math.min(1, score));
  const strokeDashoffset = circumference - strokeRatio * circumference;

  const bgRingColor = {
    green: 'stroke-emerald-100',
    amber: 'stroke-amber-100',
    critical: 'stroke-rose-100',
  }[urgency];

  const badgeBg = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    critical: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse',
  }[urgency];

  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="relative flex items-center justify-center" style={{ width: dimensions.dimension, height: dimensions.dimension }}>
        <svg
          className="transform -rotate-90"
          width={dimensions.dimension}
          height={dimensions.dimension}
        >
          {/* Background circle track */}
          <circle
            cx={dimensions.dimension / 2}
            cy={dimensions.dimension / 2}
            r={dimensions.radius}
            className={`fill-none ${bgRingColor}`}
            strokeWidth={dimensions.strokeWidth}
          />
          {/* Animated score ring */}
          <circle
            cx={dimensions.dimension / 2}
            cy={dimensions.dimension / 2}
            r={dimensions.radius}
            className="fill-none transition-all duration-700 ease-out"
            stroke={colorHex}
            strokeWidth={dimensions.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center label */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`font-black tracking-tight text-slate-800 ${dimensions.fontSize}`}>
            {percentageText}
          </span>
          {size !== 'sm' && (
            <span className={`text-[9px] uppercase font-bold tracking-widest text-slate-400 -mt-0.5`}>
              life
            </span>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeBg}`}>
              {badgeLabel}
            </span>
          </div>
          <p className="text-xs font-medium text-slate-600 mt-1">
            <strong className="text-slate-900 font-bold">{daysLeft} days</strong> left of {shelfLifeDays}d shelf life
          </p>
        </div>
      )}
    </div>
  );
};
