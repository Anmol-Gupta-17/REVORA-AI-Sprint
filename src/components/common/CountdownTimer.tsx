import React, { useState, useEffect } from 'react';
import { getFlashSaleStatus } from '../../lib/flashSale';

export interface CountdownTimerProps {
  onLiveChange?: (isLive: boolean) => void;
  className?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ onLiveChange, className = '' }) => {
  const [status, setStatus] = useState(() => getFlashSaleStatus());

  useEffect(() => {
    const timer = setInterval(() => {
      const next = getFlashSaleStatus();
      setStatus(next);
      onLiveChange?.(next.isLive);
    }, 1000);
    return () => clearInterval(timer);
  }, [onLiveChange]);

  const { isLive, formattedTimeRemaining } = status;

  return (
    <div className={`inline-flex items-center gap-1.5 font-mono ${className}`}>
      <span className="text-[10px] uppercase font-bold text-slate-400">
        {isLive ? 'Closes in' : 'Starts in'}:
      </span>
      <span className="text-xs font-black tracking-widest text-amber-300 bg-black/30 px-2 py-0.5 rounded">
        {formattedTimeRemaining}
      </span>
    </div>
  );
};

export default CountdownTimer;
