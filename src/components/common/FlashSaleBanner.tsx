import React, { useState, useEffect } from 'react';
import { getFlashSaleStatus, FlashSaleState } from '../../lib/flashSale';
import { Clock, Flame, Sparkles, Zap } from 'lucide-react';

export interface FlashSaleBannerProps {
  /** Optional callback fired whenever the flash sale active status changes */
  onStatusChange?: (isLive: boolean) => void;
  /** Whether to show the test simulation toggle button (default: true) */
  showSimulationToggle?: boolean;
  /** Custom wrapper styling */
  className?: string;
  /** Compact view for mobile drawers or cards */
  compact?: boolean;
}

/**
 * Reusable FlashSaleBanner component.
 *
 * Checks the current real-time Asia/Kolkata (IST = UTC + 5:30) clock.
 * - Active Window: 19:00:00 - 19:59:59 Asia/Kolkata
 * - Displays a live ticking countdown timer
 * - Renders a prominent 'LIVE NOW' badge when active
 * - Self-contained: runs an internal 1-second interval ticker and cleans up on unmount.
 */
export const FlashSaleBanner: React.FC<FlashSaleBannerProps> = ({
  onStatusChange,
  showSimulationToggle = true,
  className = '',
  compact = false,
}) => {
  const [simulateActive, setSimulateActive] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('deadstock_simulate_flash_sale') === 'true';
    }
    return false;
  });

  const [state, setState] = useState<FlashSaleState>(() => getFlashSaleStatus(simulateActive));

  // Ticking interval running every 1000ms
  useEffect(() => {
    // Initial sync
    const current = getFlashSaleStatus(simulateActive);
    setState(current);
    onStatusChange?.(current.isLive);

    const interval = setInterval(() => {
      const next = getFlashSaleStatus(simulateActive);
      setState(next);
      onStatusChange?.(next.isLive);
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

  if (compact) {
    return (
      <div
        className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
          isLive
            ? 'bg-gradient-to-r from-[#86124e] to-[#e11d48] text-white shadow-xs'
            : 'bg-[#4a082b] text-rose-100'
        } ${className}`}
      >
        <div className="flex items-center gap-1.5">
          {isLive ? (
            <div className="flex items-center gap-1 bg-white text-[#86124e] px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider animate-pulse">
              <Flame className="w-3 h-3 fill-[#e11d48] text-[#e11d48]" />
              <span>LIVE NOW</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[10px] text-amber-300 font-bold">
              <Clock className="w-3 h-3" />
              <span>19:00 IST</span>
            </div>
          )}
          <span className="truncate">{isLive ? 'Flash Clearance' : 'Daily Window'}</span>
        </div>

        <div className="font-mono text-amber-300 font-black tracking-widest text-xs">
          {formattedTimeRemaining}
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Daily Flash Sale Window"
      className={`relative overflow-hidden transition-all duration-300 ${
        isLive
          ? 'bg-gradient-to-r from-[#86124e] via-[#a2135a] to-[#e11d48] text-white shadow-md'
          : 'bg-[#4a082b] text-rose-50 border-b border-[#630d3b]'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
          {/* Left section: Status badge & Description */}
          <div className="flex items-center gap-3">
            {isLive ? (
              <div className="flex items-center gap-1.5 bg-white text-[#86124e] px-2.5 py-1 rounded-full text-xs font-black tracking-wider uppercase shadow-xs animate-pulse">
                <Flame className="w-3.5 h-3.5 fill-[#e11d48] text-[#e11d48]" />
                <span>LIVE NOW</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-white/10 text-rose-200 border border-white/15 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>19:00 - 20:00 IST FLASH WINDOW</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold flex items-center gap-1 text-white">
                {isLive ? (
                  <>
                    <span>Evening Flash Clearance Rush!</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </>
                ) : (
                  <span>Daily Revora Flash Clearance Window</span>
                )}
              </span>
              <span className="hidden md:inline text-xs text-rose-200/80">
                • {isLive ? 'Special flash clearance prices active across all eligible lots' : 'All near-expiry lots browsable 24/7'}
              </span>
            </div>
          </div>

          {/* Right section: Countdown Timer + Test Simulation Toggle */}
          <div className="flex items-center gap-3">
            {/* Live Ticking Countdown */}
            <div className="flex items-center gap-1.5 bg-black/25 px-3 py-1 rounded-lg border border-white/10">
              <span className="text-[10px] font-medium text-white/80 uppercase">
                {isLive ? 'Window Closes In' : 'Starts In'}:
              </span>
              <span className="font-mono text-xs font-black tracking-widest text-amber-300">
                {formattedTimeRemaining}
              </span>
            </div>

            {/* Current Real-Time Kolkata IST Time */}
            <div className="hidden lg:flex items-center gap-1 text-[11px] text-rose-200 font-mono">
              <span>{currentKolkataTime}</span>
            </div>

            {/* Simulation toggle button for development & demonstration testing */}
            {showSimulationToggle && (
              <button
                type="button"
                onClick={handleToggleSimulation}
                title="Toggle to simulate the 19:00-20:00 IST Flash Sale Window with active discounted prices"
                className={`text-[11px] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  isSimulated
                    ? 'bg-amber-400 text-slate-950 border border-amber-300 shadow-xs'
                    : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                }`}
              >
                <Zap className="w-3 h-3 text-amber-300" />
                <span>{isSimulated ? 'Exit Sim' : 'Simulate 19:00 Window'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashSaleBanner;
