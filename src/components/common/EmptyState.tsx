import React from 'react';
import { PackageOpen } from 'lucide-react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center max-w-md mx-auto my-6 space-y-3">
      <div className="w-16 h-16 rounded-2xl bg-purple-50 text-[#6d28d9] flex items-center justify-center mx-auto shadow-xs">
        {icon || <PackageOpen className="w-8 h-8" />}
      </div>
      <h3 className="text-base font-black text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
        {description}
      </p>
      {actionText && onAction && (
        <div className="pt-2">
          <button
            onClick={onAction}
            className="tap-target px-5 py-2.5 bg-[#6d28d9] hover:bg-[#5b21b6] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-xs cursor-pointer active:scale-95"
          >
            {actionText}
          </button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
