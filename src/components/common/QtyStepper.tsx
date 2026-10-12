import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion } from 'motion/react';

export interface QtyStepperProps {
  quantity: number;
  maxStock: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const QtyStepper: React.FC<QtyStepperProps> = ({
  quantity,
  maxStock,
  onAdd,
  onIncrement,
  onDecrement,
  disabled = false,
  size = 'md',
}) => {
  const isAtMax = quantity >= maxStock;

  // Unselected State: Morphing "ADD" Button
  if (quantity === 0) {
    return (
      <motion.button
        whileTap={{ scale: 0.94 }}
        onClick={onAdd}
        disabled={disabled || maxStock <= 0}
        aria-label="Add item to basket"
        className={`tap-target min-w-[76px] px-3.5 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
          size === 'sm' ? 'h-8 px-2.5 text-[11px]' : 'h-10 text-xs'
        } bg-white border border-[#6d28d9] text-[#6d28d9] hover:bg-[#ede9fe] active:bg-[#ddd6fe]`}
      >
        <span>ADD</span>
        <Plus className="w-3.5 h-3.5 text-[#6d28d9]" />
      </motion.button>
    );
  }

  // Active State: Stepper [- qty +]
  return (
    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className={`tap-target inline-flex items-center justify-between rounded-xl bg-[#6d28d9] text-white shadow-xs select-none ${
        size === 'sm' ? 'h-8 min-w-[76px] px-1' : 'h-10 min-w-[88px] px-1.5'
      }`}
    >
      {/* Minus Button */}
      <button
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/20 active:scale-90 transition-transform cursor-pointer"
      >
        <Minus className="w-3.5 h-3.5 stroke-[3]" />
      </button>

      {/* Quantity Display */}
      <span className="font-black text-xs px-2 text-center min-w-[20px]">
        {quantity}
      </span>

      {/* Plus Button */}
      <button
        onClick={onIncrement}
        disabled={isAtMax}
        aria-label="Increase quantity"
        title={isAtMax ? `Max available lot reached (${maxStock})` : 'Add one more'}
        className={`w-7 h-7 flex items-center justify-center rounded-lg transition-transform cursor-pointer ${
          isAtMax
            ? 'opacity-30 cursor-not-allowed'
            : 'hover:bg-white/20 active:scale-90'
        }`}
      >
        <Plus className="w-3.5 h-3.5 stroke-[3]" />
      </button>
    </motion.div>
  );
};

export default QtyStepper;
