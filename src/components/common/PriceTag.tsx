import React from 'react';
import { formatCurrency } from '../../lib/urgency';
import { Zap } from 'lucide-react';

export interface PriceTagProps {
  mrp: number;
  askingPrice: number;
  flashPrice?: number | null;
  isFlashActive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showDiscountBadge?: boolean;
}

export const PriceTag: React.FC<PriceTagProps> = ({
  mrp,
  askingPrice,
  flashPrice,
  isFlashActive = false,
  size = 'md',
  showDiscountBadge = true,
}) => {
  const hasFlash = flashPrice !== null && flashPrice !== undefined;
  const activePrice = isFlashActive && hasFlash ? flashPrice! : askingPrice;
  const discountPercent = Math.max(0, Math.round(((mrp - activePrice) / mrp) * 100));

  const textSizes = {
    sm: { active: 'text-sm font-black', mrp: 'text-[11px]', badge: 'text-[9px] px-1 py-0.2' },
    md: { active: 'text-base font-black', mrp: 'text-xs', badge: 'text-[10px] px-1.5 py-0.5' },
    lg: { active: 'text-2xl font-black', mrp: 'text-sm', badge: 'text-xs px-2 py-0.5' },
  }[size];

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Active Price */}
        <span
          className={`${textSizes.active} ${
            isFlashActive && hasFlash ? 'text-rose-600' : 'text-slate-900'
          }`}
        >
          {formatCurrency(activePrice)}
        </span>

        {/* Strikethrough MRP */}
        {mrp > activePrice && (
          <span className={`text-slate-400 line-through font-medium ${textSizes.mrp}`}>
            {formatCurrency(mrp)}
          </span>
        )}

        {/* Discount Badge */}
        {showDiscountBadge && discountPercent > 0 && (
          <span
            className={`font-black rounded uppercase tracking-wider ${textSizes.badge} ${
              isFlashActive && hasFlash
                ? 'bg-rose-100 text-rose-700'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            {discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Flash Sale status teaser outside active hour */}
      {!isFlashActive && hasFlash && (
        <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5 mt-0.5">
          <Zap className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
          <span>Flash: {formatCurrency(flashPrice!)} (19:00 IST)</span>
        </span>
      )}
    </div>
  );
};

export default PriceTag;
