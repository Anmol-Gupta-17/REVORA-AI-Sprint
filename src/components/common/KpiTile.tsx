import React from 'react';

export interface KpiTileProps {
  label: string;
  value: string;
  subtext?: string;
  trend?: string;
  icon?: React.ReactNode;
  variant?: 'purple' | 'emerald' | 'amber';
}

export const KpiTile: React.FC<KpiTileProps> = ({
  label,
  value,
  subtext,
  trend,
  icon,
  variant = 'purple',
}) => {
  const variantStyles = {
    purple: 'bg-purple-50 text-[#6d28d9]',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  }[variant];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-start justify-between gap-3">
      <div className="space-y-1">
        <span className="text-xs font-semibold text-slate-500 block">{label}</span>
        <h4 className="text-xl sm:text-2xl font-black text-slate-900 leading-none">{value}</h4>
        {subtext && <p className="text-[11px] text-slate-400 font-medium">{subtext}</p>}
      </div>

      <div className="flex flex-col items-end gap-1">
        {icon && (
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${variantStyles}`}>
            {icon}
          </div>
        )}
        {trend && (
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default KpiTile;
