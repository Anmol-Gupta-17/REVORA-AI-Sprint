import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MOCK_LISTINGS } from '../../data/mockListings';
import { ProductCard } from '../../components/common/ProductCard';
import { ExpiryRing } from '../../components/common/ExpiryRing';
import { PriceTag } from '../../components/common/PriceTag';
import { QtyStepper } from '../../components/common/QtyStepper';
import { CategoryChip } from '../../components/common/CategoryChip';
import { CountdownTimer } from '../../components/common/CountdownTimer';
import { FlashBanner } from '../../components/common/FlashBanner';
import { BottomSheet } from '../../components/common/BottomSheet';
import { ProductCardSkeleton, Skeleton } from '../../components/common/Skeleton';
import { Toast } from '../../components/common/Toast';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusTimeline } from '../../components/common/StatusTimeline';
import { KpiTile } from '../../components/common/KpiTile';
import { RecommendationCard } from '../../components/common/RecommendationCard';
import { OrderStatus } from '../../types';
import {
  Boxes,
  Sparkles,
  ShoppingBag,
  Flame,
  ArrowLeft,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';

export const StyleguidePage: React.FC = () => {
  // Interactive state hooks
  const [stepperVal, setStepperVal] = useState(2);
  const [activeChip, setActiveChip] = useState('snacks');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [currentTimelineStatus, setCurrentTimelineStatus] = useState<OrderStatus>('packed');

  const sampleListing = MOCK_LISTINGS[0];
  const urgentListing = MOCK_LISTINGS[10]; // Cold pressed juice (1d left)
  const safeListing = MOCK_LISTINGS[35];   // Nutella (220d left)

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-28">
      {/* Top Banner & Header */}
      <FlashBanner showSimulationToggle={true} />

      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-[#6d28d9]">Revora.</span>
                <span className="text-xs font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-[#6d28d9]">
                  Design System
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Component Library & Interactive Styleguide (/styleguide)
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="px-4 py-2 bg-[#6d28d9] hover:bg-[#5b21b6] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            Go to App Home
          </Link>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-12">
        {/* Section 1: Expiry Ring SVG Showcase */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900">1. ExpiryRing Component</h2>
            <p className="text-xs text-slate-500">
              Dynamically computes <code>days_left / shelf_life_days</code>. Green (&gt;0.5), Amber (0.2-0.5), Red (&lt;0.2), Expired (&lt;=0).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 items-center">
            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center">
              <span className="text-xs font-bold text-slate-400 mb-3">Green (&gt;50% life)</span>
              <ExpiryRing expiryDate={safeListing.expiryDate} shelfLifeDays={safeListing.shelfLifeDays} size="lg" showDetails={true} />
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center">
              <span className="text-xs font-bold text-slate-400 mb-3">Amber (20%-50%)</span>
              <ExpiryRing expiryDate={MOCK_LISTINGS[26].expiryDate} shelfLifeDays={MOCK_LISTINGS[26].shelfLifeDays} size="lg" showDetails={true} />
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center">
              <span className="text-xs font-bold text-slate-400 mb-3">Red (&lt;20% Urgent)</span>
              <ExpiryRing expiryDate={urgentListing.expiryDate} shelfLifeDays={urgentListing.shelfLifeDays} size="lg" showDetails={true} />
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl flex flex-col items-center text-center">
              <span className="text-xs font-bold text-slate-400 mb-3">Expired (&lt;=0 days)</span>
              <ExpiryRing expiryDate="2026-10-01" shelfLifeDays={120} size="lg" showDetails={true} />
            </div>
          </div>
        </section>

        {/* Section 2: ProductCard Showcase */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900">2. ProductCard Component</h2>
            <p className="text-xs text-slate-500">
              Compact 2-column mobile to 4-column desktop card with image, title, expiry ring, price tag, and morphing stepper.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-2">Standard Clearance</span>
              <ProductCard listing={sampleListing} isFlashLive={false} />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-2">Expires Today / Urgent</span>
              <ProductCard listing={urgentListing} isFlashLive={false} />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-2">Live Flash Rate Active</span>
              <ProductCard listing={sampleListing} isFlashLive={true} />
            </div>
          </div>
        </section>

        {/* Section 3: QtyStepper & PriceTag Atoms */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900">3. QtyStepper & PriceTag Atoms</h2>
            <p className="text-xs text-slate-500">
              Interactive 44px tap-target stepper with stock limit protection + formatted PriceTag with discount badges.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 bg-slate-50 rounded-2xl space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400 block">
                QtyStepper (Max Stock: 5)
              </span>
              <div className="flex items-center gap-4">
                <QtyStepper
                  quantity={stepperVal}
                  maxStock={5}
                  onAdd={() => setStepperVal(1)}
                  onIncrement={() => setStepperVal((v) => Math.min(5, v + 1))}
                  onDecrement={() => setStepperVal((v) => Math.max(0, v - 1))}
                />
                <span className="text-xs text-slate-500 font-medium">
                  Current: <strong>{stepperVal}</strong> {stepperVal >= 5 && '(Max Reached!)'}
                </span>
                <button
                  onClick={() => setStepperVal(0)}
                  className="text-xs text-slate-400 underline hover:text-slate-700 ml-auto"
                >
                  Reset to 0 (ADD)
                </button>
              </div>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400 block">
                PriceTag Variants
              </span>
              <div className="space-y-3">
                <PriceTag mrp={480} askingPrice={190} size="md" />
                <PriceTag mrp={1499} askingPrice={699} flashPrice={549} isFlashActive={true} size="md" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Category Chips & Countdown Timer */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900">4. Category Chips & CountdownTimer</h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {[
              { id: 'snacks', name: 'Snacks & Munchies', badge: 'HOT' },
              { id: 'grocery', name: 'Grocery & Staples' },
              { id: 'pharma', name: 'Pharma & Meds', badge: 'OTC' },
              { id: 'beverages', name: 'Cold Drinks' },
              { id: 'electronics', name: 'Tech Lots' },
            ].map((chip) => (
              <CategoryChip
                key={chip.id}
                id={chip.id}
                name={chip.name}
                badge={chip.badge}
                isActive={activeChip === chip.id}
                onClick={() => setActiveChip(chip.id)}
              />
            ))}
          </div>

          <div className="pt-2 flex items-center gap-4">
            <span className="text-xs font-bold text-slate-600">Standalone CountdownTimer:</span>
            <CountdownTimer />
          </div>
        </section>

        {/* Section 5: StatusTimeline & KPI Tiles */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-900">5. StatusTimeline & KPI Tiles</h2>
              <p className="text-xs text-slate-500">Live order fulfillment tracker + seller analytics metrics.</p>
            </div>
            <div className="flex gap-1 text-xs">
              {(['placed', 'confirmed', 'packed', 'dispatched'] as OrderStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setCurrentTimelineStatus(st)}
                  className={`px-2 py-1 rounded-lg font-bold text-[11px] capitalize ${
                    currentTimelineStatus === st
                      ? 'bg-[#6d28d9] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <StatusTimeline currentStatus={currentTimelineStatus} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <KpiTile label="Cash Recovered" value="₹3,84,500" subtext="Last 7 days" trend="+18.4%" variant="purple" />
            <KpiTile label="Stock Cleared" value="8,420 Units" subtext="24 lots liquidated" trend="+12%" variant="emerald" />
            <KpiTile label="Margin Protected" value="72.5%" subtext="Saved from dump write-off" variant="amber" />
          </div>
        </section>

        {/* Section 6: RecommendationCard (Clearance Plan Engine) */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900">6. RecommendationCard (Clearance Plan)</h2>
            <p className="text-xs text-slate-500">Smart AI recommendation cards for sellers to accept or skip clearance strategies.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <RecommendationCard
              recommendation={{
                id: 'rec-demo-1',
                listingId: 'p-1',
                listingTitle: 'Britannia Good Day Butter Cookies Value Pack',
                strategy: 'Flash Sale',
                discountSuggested: 65,
                reason: 'Critical: Only 2 days left. Placing in 19:00 IST Flash Rush will maximize sell-through velocity.',
                projectedRecovery: 4850,
              }}
            />
            <RecommendationCard
              recommendation={{
                id: 'rec-demo-2',
                listingId: 'p-2',
                listingTitle: 'Dolo 650 Paracetamol Tablets Master Box',
                strategy: 'Wholesale Bulk',
                discountSuggested: 45,
                reason: 'High inventory volume. Bundle with OTC vitamins for institutional pharmacy procurement.',
                projectedRecovery: 18400,
              }}
            />
          </div>
        </section>

        {/* Section 7: Skeletons, EmptyState & Interactive BottomSheet Trigger */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900">7. Loaders, Modals & Empty States</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setIsSheetOpen(true)}
                className="px-3 py-1.5 bg-[#6d28d9] text-white rounded-xl text-xs font-bold"
              >
                Open BottomSheet
              </button>
              <button
                onClick={() => setShowToast(true)}
                className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Trigger Toast
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-2">Product Card Skeleton Loader</span>
              <ProductCardSkeleton />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-2">EmptyState Component</span>
              <EmptyState
                title="Your Basket is Empty"
                description="Explore clearance lots in FMCG, pharma, or electronics at up to 80% off."
                actionText="Start Shopping"
                onAction={() => alert('Start shopping action')}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Interactive Bottom Sheet */}
      <BottomSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} title="Sort & Filter Batches">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            This is the reusable <strong>BottomSheet</strong> component. It slides up smoothly from the bottom on mobile and centers on tablet/desktop.
          </p>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Sort Order</label>
            <select className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold">
              <option>Most Urgent First (&lt;20% Shelf Life)</option>
              <option>Highest Discount %</option>
              <option>Price: Low to High</option>
            </select>
          </div>
          <button
            onClick={() => setIsSheetOpen(false)}
            className="w-full py-3 bg-[#6d28d9] text-white rounded-xl text-xs font-black uppercase tracking-wider"
          >
            Apply Filters
          </button>
        </div>
      </BottomSheet>

      {/* Toast Notification */}
      <Toast
        message="Item added to basket with instant clearance discount!"
        type="success"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default StyleguidePage;
