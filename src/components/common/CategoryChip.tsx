import React from 'react';
import { motion } from 'motion/react';

export interface CategoryChipProps {
  id: string;
  name: string;
  icon?: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  badge?: string;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  name,
  icon,
  isActive,
  onClick,
  badge,
}) => {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`tap-target shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${
        isActive
          ? 'bg-[#6d28d9] text-white border-[#6d28d9] shadow-sm'
          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      {icon && (
        <span className={`text-sm ${isActive ? 'text-white' : 'text-[#6d28d9]'}`}>
          {icon}
        </span>
      )}
      <span className="whitespace-nowrap">{name}</span>
      {badge && (
        <span
          className={`px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase ${
            isActive ? 'bg-white text-[#6d28d9]' : 'bg-rose-100 text-rose-700'
          }`}
        >
          {badge}
        </span>
      )}
    </motion.button>
  );
};

export default CategoryChip;
