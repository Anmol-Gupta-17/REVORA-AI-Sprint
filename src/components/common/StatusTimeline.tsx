import React from 'react';
import { OrderStatus } from '../../types';
import { Check, Clock, Package, Truck, CheckCircle2 } from 'lucide-react';

export interface StatusTimelineProps {
  currentStatus: OrderStatus;
  deliveryType?: 'delivery' | 'pickup';
}

const STEPS: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'placed', label: 'Order Placed', icon: Clock },
  { status: 'confirmed', label: 'Seller Confirmed', icon: CheckCircle2 },
  { status: 'packed', label: 'Packed & Verified', icon: Package },
  { status: 'dispatched', label: 'Dispatched / Ready', icon: Truck },
];

export const StatusTimeline: React.FC<StatusTimelineProps> = ({
  currentStatus,
  deliveryType = 'delivery',
}) => {
  const statusRank: Record<OrderStatus, number> = {
    placed: 0,
    confirmed: 1,
    packed: 2,
    dispatched: 3,
  };

  const activeIndex = statusRank[currentStatus] ?? 0;

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Background track line */}
        <div className="absolute top-4 left-4 right-4 h-1 bg-slate-200 -z-0" />
        {/* Active progress fill line */}
        <div
          className="absolute top-4 left-4 h-1 bg-[#6d28d9] transition-all duration-500 -z-0"
          style={{ width: `${(activeIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, idx) => {
          const isDone = idx <= activeIndex;
          const isCurrent = idx === activeIndex;
          const Icon = step.icon;

          return (
            <div key={step.status} className="flex flex-col items-center relative z-10">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold transition-all shadow-xs ${
                  isDone
                    ? 'bg-[#6d28d9] text-white ring-4 ring-purple-100'
                    : 'bg-white text-slate-400 border-2 border-slate-200'
                } ${isCurrent ? 'scale-110' : ''}`}
              >
                {isDone && idx < activeIndex ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`text-[10px] mt-2 font-bold text-center max-w-[70px] leading-tight ${
                  isDone ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.status === 'dispatched' && deliveryType === 'pickup'
                  ? 'Ready for Pickup'
                  : step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;
