import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext';
import { ListingCard } from '../components/listings/ListingCard';
import { EnquiryModal } from '../components/enquiry/EnquiryModal';
import { FlashSaleBanner } from '../components/common/FlashSaleBanner';
import { calculateExpiryScore, formatCurrency } from '../lib/urgency';
import { Listing } from '../types/marketplace.types';
import {
  Search,
  Zap,
  ArrowUpDown,
  Filter,
  Flame,
  Star,
  ShoppingBasket,
  Pill,
  Laptop,
  CupSoda,
  Sparkles,
  ChevronDown,
  RotateCcw,
  Plus,
  Building2,
} from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  bgClass: string;
}

const CATEGORIES: CategoryItem[] = [
  { id: 'All', name: 'All Lots', icon: <ShoppingBasket className="w-5 h-5 text-[#86124e]" />, bgClass: 'bg-rose-50' },
  { id: 'Urgent', name: 'Critical Urgency', icon: <Flame className="w-5 h-5 text-rose-600" />, bgClass: 'bg-rose-100' },
  { id: 'FMCG', name: 'FMCG Goods', icon: <ShoppingBasket className="w-5 h-5 text-amber-600" />, bgClass: 'bg-amber-50' },
  { id: 'Pharma', name: 'Pharma & Meds', icon: <Pill className="w-5 h-5 text-emerald-600" />, bgClass: 'bg-emerald-50' },
  { id: 'Electronics', name: 'Electronics', icon: <Laptop className="w-5 h-5 text-blue-600" />, bgClass: 'bg-blue-50' },
  { id: 'Food & Beverage', name: 'Drinks & Snacks', icon: <CupSoda className="w-5 h-5 text-purple-600" />, bgClass: 'bg-purple-50' },
  { id: 'Cosmetics & Personal Care', name: 'Personal Care', icon: <Sparkles className="w-5 h-5 text-pink-600" />, bgClass: 'bg-pink-50' },
];

export const HomePage: React.FC = () => {
  const { listings, flashSale, commerceMode, setCommerceMode } = useMarketplace();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState('urgency');
  const [onlyFlashEligible, setOnlyFlashEligible] = useState(false);

  // Enquiry modal state
  const [selectedListingForEnquiry, setSelectedListingForEnquiry] = useState<Listing | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  // Filtered & sorted listings
  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        if (item.status !== 'active') return false;

        // Category filter or special Urgent clearance tab (< 0.2 score)
        if (selectedCategory === 'Urgent') {
          const score = calculateExpiryScore(item.expiry_date, item.shelf_life_days).score;
          if (score >= 0.2) return false;
        } else if (selectedCategory !== 'All' && item.category !== selectedCategory) {
          return false;
        }

        // Flash sale filter
        if (onlyFlashEligible && (item.flash_price === null || item.flash_price === undefined)) {
          return false;
        }

        // Search text
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchDesc = item.description.toLowerCase().includes(q);
          const matchCat = item.category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchCat) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'urgency') {
          const scoreA = calculateExpiryScore(a.expiry_date, a.shelf_life_days).score;
          const scoreB = calculateExpiryScore(b.expiry_date, b.shelf_life_days).score;
          return scoreA - scoreB;
        }
        if (sortBy === 'expiry_green') {
          const scoreA = calculateExpiryScore(a.expiry_date, a.shelf_life_days).score;
          const scoreB = calculateExpiryScore(b.expiry_date, b.shelf_life_days).score;
          return scoreB - scoreA;
        }
        if (sortBy === 'price_asc') {
          const priceA = flashSale.isLive && a.flash_price ? a.flash_price : a.asking_price;
          const priceB = flashSale.isLive && b.flash_price ? b.flash_price : b.asking_price;
          return priceA - priceB;
        }
        if (sortBy === 'discount') {
          const discA = (a.mrp - a.asking_price) / a.mrp;
          const discB = (b.mrp - b.asking_price) / b.mrp;
          return discB - discA;
        }
        if (sortBy === 'newest') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return 0;
      });
  }, [listings, selectedCategory, onlyFlashEligible, searchTerm, sortBy, flashSale.isLive]);

  // Frequently bought / high clearance urgent items for horizontal strip
  const highClearanceItems = useMemo(() => {
    return listings
      .filter((item) => item.status === 'active')
      .sort((a, b) => {
        const scoreA = calculateExpiryScore(a.expiry_date, a.shelf_life_days).score;
        const scoreB = calculateExpiryScore(b.expiry_date, b.shelf_life_days).score;
        return scoreA - scoreB;
      })
      .slice(0, 6);
  }, [listings]);

  const handleOpenEnquiry = (listing: Listing) => {
    setSelectedListingForEnquiry(listing);
    setIsEnquiryModalOpen(true);
  };

  const currentCategoryLabel = CATEGORIES.find((c) => c.id === selectedCategory)?.name || 'All Lots';

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      {/* Daily Flash Clearance Banner (19:00 - 20:00 Asia/Kolkata) */}
      <FlashSaleBanner />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-4 space-y-5">
        {/* Instamart-Style Top Search & Clearance Window Header */}
        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Pill */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for items, brands, or categories in Revora..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#86124e]/20 focus:border-[#86124e] transition-all text-slate-900 placeholder-slate-400"
            />
          </div>

          {/* Delivery & Flash Window Tagline (Instamart style "30-45 MINS" equivalent) */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div className="flex flex-col text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Clearance Window
              </span>
              <span className="text-xs sm:text-sm font-black text-[#e45a27] border-b-2 border-[#e45a27] pb-0.5 inline-block">
                19:00 - 20:00 IST DAILY
              </span>
            </div>

            {/* Flash only toggle */}
            <button
              onClick={() => setOnlyFlashEligible(!onlyFlashEligible)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                onlyFlashEligible
                  ? 'bg-[#86124e] text-white border-[#86124e] shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Flash Only</span>
            </button>
          </div>
        </div>

        {/* B2B / B2C Active Commerce Mode Indicator Bar */}
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
            commerceMode === 'B2B'
              ? 'bg-purple-50/90 border-purple-200 text-purple-950'
              : 'bg-rose-50/90 border-rose-200 text-rose-950'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                commerceMode === 'B2B'
                  ? 'bg-[#6d28d9] text-white shadow-xs'
                  : 'bg-[#86124e] text-white shadow-xs'
              }`}
            >
              {commerceMode === 'B2B' ? (
                <Building2 className="w-5 h-5 text-white" />
              ) : (
                <Zap className="w-5 h-5 text-amber-300" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider">
                  {commerceMode === 'B2B'
                    ? 'B2B Wholesale Lots Mode Active'
                    : 'B2C Retail Quick Commerce Mode Active'}
                </span>
                <span
                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                    commerceMode === 'B2B'
                      ? 'bg-purple-100 text-[#6d28d9] border-purple-300'
                      : 'bg-rose-100 text-[#86124e] border-rose-300'
                  }`}
                >
                  {commerceMode === 'B2B' ? 'Tiered Cartons & GST' : 'Instant Basket Rush'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">
                {commerceMode === 'B2B'
                  ? 'Wholesale carton liquidation, pallet lots, and business invoicing. Minimum order quantities apply for bulk volume discounts.'
                  : 'Single retail consumer packs, instant doorstep delivery, and zero minimum lot restrictions. Snag individual items at up to 80% off.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setCommerceMode(commerceMode === 'B2B' ? 'B2C' : 'B2B')}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Switch to {commerceMode === 'B2B' ? 'B2C Retail' : 'B2B Wholesale'}</span>
              <ArrowUpDown className="w-3 h-3 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Instamart-Style Hero Promotional Card (Matching Screen 1 in reference) */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#fce7f3] via-[#f3e8ff] to-[#ffedd5] border border-rose-200/60 p-5 sm:p-7 shadow-xs">
          <div className="relative z-10 max-w-xl">
            {/* Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-[#86124e] text-xs font-black tracking-wider uppercase mb-3 shadow-2xs border border-rose-200">
              <span className="w-2 h-2 rounded-full bg-[#86124e] animate-ping" />
              <span>Revora Clearance Engine</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              Liquidating DeadStock? <br />
              <span className="text-[#86124e]">We recover cash as well!</span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              Wholesale FMCG, pharma, and electronics stock liquidation with live circular SVG expiry health rings, buyer inquiries, and database Row Level Security.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
              <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-rose-100">
                ⚡ 50% - 80% Off MRP
              </span>
              <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-rose-100">
                🔒 Postgres RLS Protected
              </span>
              <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-rose-100">
                ⏱️ 19:00 IST Flash Rush
              </span>
            </div>
          </div>

          {/* Decorative ambient background accents */}
          <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-20 bg-gradient-to-l from-[#86124e] to-transparent pointer-events-none" />
        </div>

        {/* Recharts Price Trend Callout for Bulk Buyers */}
        <div className="bg-gradient-to-r from-purple-950 via-[#4c1d95] to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-5 border border-purple-800/80">
          <div className="relative z-10 max-w-xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/30 text-purple-200 text-xs font-bold border border-purple-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Bulk Procurement Intelligence</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Predict Price Markdown Curves & Buy at the Sweet Spot
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              Our interactive Recharts data visualization plots near-expiry price decay from 90 days out down to 0 days, identifying the optimal 3–7 day window where bulk buyers capture 72%–80% discounts.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/buyer/trends"
              className="px-5 py-2.5 rounded-2xl bg-[#a855f7] hover:bg-[#9333ea] text-white text-xs font-black transition-all shadow-md flex items-center gap-2 group"
            >
              <span>Explore Price Trend Chart</span>
              <ArrowUpDown className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform" />
            </Link>
            <Link
              to="/buyer/dashboard?tab=sweetspot"
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20"
            >
              <span>View Sweet Spot Batches</span>
            </Link>
          </div>

          <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-purple-500/20 to-transparent pointer-events-none" />
        </div>

        {/* Instamart Screen 1 Reference: "Frequently bought / Urgent Clearance Lots" Strip */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#e45a27]" />
              <span>Urgent Clearance Lots (Near Expiry)</span>
            </h2>
            <span className="text-xs font-bold text-[#86124e]">
              Expiring Soonest
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 overflow-x-auto pb-1">
            {highClearanceItems.map((item) => {
              const activePrice = flashSale.isLive && item.flash_price ? item.flash_price : item.asking_price;
              const disc = Math.round(((item.mrp - activePrice) / item.mrp) * 100);

              return (
                <div
                  key={`urgent-${item.id}`}
                  className="group relative bg-white rounded-xl border border-slate-200 hover:border-slate-300 p-2.5 flex flex-col justify-between transition-all hover:shadow-xs"
                >
                  {/* Image + Discount badge + Add button */}
                  <div className="relative h-24 w-full bg-slate-50 rounded-lg flex items-center justify-center p-1.5 overflow-hidden">
                    <img
                      src={item.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300'}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300';
                      }}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                    />

                    {/* Discount badge */}
                    {disc > 0 && (
                      <span className="absolute top-1 left-1 bg-[#e45a27] text-white text-[9px] font-black px-1 rounded">
                        {disc}% OFF
                      </span>
                    )}

                    {/* Instamart-style Green '+' button in top-right */}
                    <button
                      onClick={() => handleOpenEnquiry(item)}
                      title="Quick Enquire"
                      className="absolute top-1 right-1 w-6 h-6 bg-white border border-emerald-600 rounded-md text-emerald-700 hover:bg-emerald-50 flex items-center justify-center shadow-2xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Title & Price */}
                  <div className="mt-2">
                    <h3 className="text-xs font-bold text-slate-800 line-clamp-1 leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                      {item.quantity} {item.unit}
                    </p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-xs font-black text-slate-900">
                        {formatCurrency(activePrice)}
                      </span>
                      <span className="text-[10px] text-slate-400 line-through">
                        {formatCurrency(item.mrp)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instamart Screen 2 Reference: Vertical Category Sidebar + Main Product Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Vertical Icon Category Navigation (Screen 2 reference) */}
          <div className="md:col-span-3 lg:col-span-3 bg-white rounded-3xl p-3 border border-slate-200/80 shadow-xs space-y-1">
            <div className="px-3 py-2 border-b border-slate-100 mb-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                Categories
              </span>
            </div>

            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#86124e] text-white shadow-xs font-bold'
                      : 'hover:bg-slate-50 text-slate-700 font-semibold'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-white/20 text-white' : cat.bgClass
                    }`}
                  >
                    {cat.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs truncate block">{cat.name}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Product Feed with Header, Sort, and Grid */}
          <div className="md:col-span-9 lg:col-span-9 space-y-4">
            {/* Header bar: Title (X items) + Sort Options */}
            <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {currentCategoryLabel}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    ({filteredListings.length} lots)
                  </span>
                </h2>
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer text-xs"
                  >
                    <option value="urgency">Expiry Urgency (Most Urgent)</option>
                    <option value="expiry_green">Safest Expiry Buffer</option>
                    <option value="discount">Highest Discount %</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="newest">Newly Listed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Cards Grid */}
            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredListings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    onEnquire={handleOpenEnquiry}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <ShoppingBasket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No items match your criteria</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Try switching categories, clearing search filters, or checking back during the 19:00 IST flash clearance.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                    setOnlyFlashEligible(false);
                  }}
                  className="mt-4 px-4 py-2 bg-[#86124e] text-white rounded-xl text-xs font-bold hover:bg-[#720e41] transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <EnquiryModal
        listing={selectedListingForEnquiry}
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
      />
    </div>
  );
};
