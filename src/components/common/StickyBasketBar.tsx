import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../lib/urgency';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export const StickyBasketBar: React.FC = () => {
  const navigate = useNavigate();
  const totalCount = useCartStore((state) => state.getTotalCount());
  const totalPrice = useCartStore((state) => state.getTotalPrice());
  const totalSavings = useCartStore((state) => state.getTotalSavings());

  if (totalCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="fixed bottom-16 sm:bottom-6 left-0 right-0 z-40 px-3 sm:px-6 max-w-xl mx-auto pointer-events-none"
      >
        <div
          onClick={() => navigate('/basket')}
          className="pointer-events-auto bg-[#6d28d9] text-white rounded-2xl p-3 sm:p-3.5 shadow-2xl flex items-center justify-between border border-white/20 cursor-pointer active:scale-[0.99] transition-transform hover:bg-[#5b21b6]"
        >
          {/* Item count & Price summary */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-white">
                  {totalCount} {totalCount === 1 ? 'item' : 'items'}
                </span>
                <span className="text-white/40">|</span>
                <span className="font-black text-base text-white">
                  {formatCurrency(totalPrice)}
                </span>
              </div>
              {totalSavings > 0 && (
                <span className="text-[11px] font-bold text-emerald-300 block">
                  You save {formatCurrency(totalSavings)} on MRP!
                </span>
              )}
            </div>
          </div>

          {/* View Basket Action */}
          <div className="flex items-center gap-1.5 font-black text-xs uppercase tracking-wider bg-white/20 hover:bg-white/30 px-3 py-2 rounded-xl transition-colors">
            <span>View Basket</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default StickyBasketBar;
