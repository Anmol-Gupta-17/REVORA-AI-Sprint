import React, { useState, useEffect } from 'react';
import { getFlashSaleStatus, FlashSaleState } from '../../lib/flashSale';
import { Clock, Flame, Sparkles, Zap } from 'lucide-react';

export interface FlashBannerProps {
  onStatusChange?: (isLive: boolean) => void;
  showSimulationToggle?: boolean;
}

export const FlashBanner: React.FC<FlashBannerProps> = ({
  onStatusChange,
  showSimulationToggle = true,
}) => {
  const [simulateActive, setSimulateActive] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('deadstock_simulate_flash_sale') === 'true';
    }
    return false;
  });

  const [state, setState] = useState<FlashSaleState>(() => getFlashSaleStatus(simulateActive));

  useEffect(() => {
    const next = getFlashSaleStatus(simulateActive);
    setState(next);
    onStatusChange?.(next.isLive);

    const interval = setInterval(() => {
      const s = getFlashSaleStatus(simulateActive);
      setState(s);
      onStatusChange?.(s.isLive);
    }, 1000);

    return () => clearInterval(interval);
  }, [simulateActive, onStatusChange]);

  const handleToggleSimulation = () => {
    const nextVal = !simulateActive;
    setSimulateActive(nextVal);
    if (typeof window !== 'undefined') {
      localStorage.setItem('deadstock_simulate_flash_sale', String(nextVal));
    }
  };

  const { isLive, formattedTimeRemaining, currentKolkataTime, isSimulated } = state;

  return (
    <div
      role="region"
      aria-label="Daily Flash Sale Window"
      className={`relative overflow-hidden transition-all duration-300 ${
        isLive
          ? 'bg-gradient-to-r from-[#e11d48] via-[#ea580c] to-[#6d28d9] text-white shadow-md'
          : 'bg-[#3b0764] text-purple-100 border-b border-[#4c1d95]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Left: Badge & Description */}
          <div className="flex items-center gap-2.5">
            {isLive ? (
              <div className="flex items-center gap-1 bg-white text-[#e11d48] px-2 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider shadow-xs animate-pulse">
                <Flame className="w-3.5 h-3.5 fill-[#e11d48]" />
                <span>LIVE NOW</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-white/10 text-purple-200 border border-white/15 px-2 py-0.5 rounded-full text-[10px] font-bold">
                <Clock className="w-3 h-3 text-amber-300" />
                <span>19:00 - 20:00 IST DAILY</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold flex items-center gap-1 text-white">
                {isLive ? (
                  <>
                    <span>Evening Flash Clearance Rush!</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </>
                ) : (
                  <span>Daily Flash Clearance Window</span>
                )}
              </span>
              <span className="hidden md:inline text-[11px] text-purple-200">
                • {isLive ? 'Special flash prices unlocked on all lots' : 'Listings stay 100% browsable 24/7'}
              </span>
            </div>
          </div>

          {/* Right: Countdown & Sim Button */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-lg border border-white/10">
              <span className="text-[10px] font-medium text-white/80 uppercase">
                {isLive ? 'Closes in' : 'Starts in'}:
              </span>
              <span className="font-mono text-xs font-black tracking-widest text-amber-300">
                {formattedTimeRemaining}
              </span>
            </div>

            <span className="hidden lg:inline text-[10px] font-mono text-purple-300">
              {currentKolkataTime}
            </span>

            {showSimulationToggle && (
              <button
                type="button"
                onClick={handleToggleSimulation}
                title="Toggle simulated 19:00 IST window for instant testing"
                className={`text-[10px] px-2 py-0.5 rounded font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  isSimulated
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-300" />
                <span>{isSimulated ? 'Exit Sim' : 'Simulate Flash'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashBanner;
