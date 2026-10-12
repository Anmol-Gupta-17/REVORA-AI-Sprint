import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { BulkPriceTrendChart } from '../../components/buyer/BulkPriceTrendChart';
import { FlashSaleBanner } from '../../components/common/FlashSaleBanner';
import { ListingCard } from '../../components/listings/ListingCard';
import { EnquiryModal } from '../../components/enquiry/EnquiryModal';
import { calculateExpiryScore, formatCurrency } from '../../lib/urgency';
import { Listing } from '../../types/marketplace.types';
import {
  TrendingDown,
  MessageSquare,
  Flame,
  Sparkles,
  Clock,
  ArrowLeft,
  Phone,
  ExternalLink,
  ShieldCheck,
  BarChart3,
  ShoppingBag,
  Zap,
  CheckCircle2,
  Inbox,
} from 'lucide-react';

export type BuyerDashboardTab = 'trends' | 'enquiries' | 'sweetspot';

export const BuyerDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as BuyerDashboardTab) || 'trends';
  const [activeTab, setActiveTab] = useState<BuyerDashboardTab>(initialTab);

  const { listings, buyerEnquiries, flashSale } = useMarketplace();

  // Enquiry modal state
  const [selectedListingForEnquiry, setSelectedListingForEnquiry] = useState<Listing | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  // Sync tab change with URL search param
  const handleTabChange = (tab: BuyerDashboardTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  useEffect(() => {
    const tabParam = searchParams.get('tab') as BuyerDashboardTab;
    if (tabParam && (tabParam === 'trends' || tabParam === 'enquiries' || tabParam === 'sweetspot')) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Find listings in the sweet spot window (3 to 7 days remaining)
  const sweetSpotListings = useMemo(() => {
    return listings.filter((item) => {
      if (item.status !== 'active') return false;
      const { daysLeft } = calculateExpiryScore(item.expiry_date, item.shelf_life_days);
      return daysLeft >= 3 && daysLeft <= 7;
    });
  }, [listings]);

  // Average discount across active listings
  const avgDiscount = useMemo(() => {
    const active = listings.filter((l) => l.status === 'active');
    if (!active.length) return 65;
    const totalDisc = active.reduce((acc, curr) => {
      const price = flashSale.isLive && curr.flash_price ? curr.flash_price : curr.asking_price;
      return acc + ((curr.mrp - price) / curr.mrp) * 100;
    }, 0);
    return Math.round(totalDisc / active.length);
  }, [listings, flashSale.isLive]);

  const handleOpenEnquiry = (listing: Listing) => {
    setSelectedListingForEnquiry(listing);
    setIsEnquiryModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-24">
      {/* 19:00 - 20:00 Asia/Kolkata Flash Sale Banner */}
      <FlashSaleBanner />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#6d28d9] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Lots</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-[#6d28d9] border border-purple-200">
              <ShieldCheck className="w-3 h-3 text-[#6d28d9]" />
              <span>Verified Buyer Workspace</span>
            </span>
          </div>
        </div>

        {/* Buyer Portal Header & KPI Summary */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-[#6d28d9] bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                  Revora Buyer Intelligence
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Near-Expiry Analytics
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5 tracking-tight">
                Buyer Procurement Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Track real-time near-expiry price decay curves, monitor your direct seller enquiries, and capitalize on the 3–7 day optimal buying window for maximum margin.
              </p>
            </div>

            {/* Quick KPI stats */}
            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="p-3 bg-purple-50/70 rounded-2xl border border-purple-100 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Optimal Window</span>
                <span className="text-base sm:text-lg font-black text-[#6d28d9] block mt-0.5">3–7 Days</span>
                <span className="text-[10px] text-purple-700 font-semibold">{sweetSpotListings.length} Active Lots</span>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-100 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Avg Clearance</span>
                <span className="text-base sm:text-lg font-black text-emerald-700 block mt-0.5">{avgDiscount}% OFF</span>
                <span className="text-[10px] text-emerald-600 font-semibold">Below MRP</span>
              </div>

              <div className="p-3 bg-rose-50/70 rounded-2xl border border-rose-100 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">My Inquiries</span>
                <span className="text-base sm:text-lg font-black text-[#86124e] block mt-0.5">{buyerEnquiries.length}</span>
                <span className="text-[10px] text-rose-600 font-semibold">Submitted</span>
              </div>
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="flex items-center gap-2 border-t border-slate-100 mt-6 pt-4 overflow-x-auto">
            <button
              onClick={() => handleTabChange('trends')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'trends'
                  ? 'bg-[#6d28d9] text-white shadow-sm shadow-[#6d28d9]/30'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Price Trend Chart & Timing</span>
              <span className="px-1.5 py-0.2 bg-white/20 text-white rounded text-[10px] font-black">
                Recharts
              </span>
            </button>

            <button
              onClick={() => handleTabChange('enquiries')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'enquiries'
                  ? 'bg-[#6d28d9] text-white shadow-sm shadow-[#6d28d9]/30'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>My Enquiries & Bids</span>
              <span className="px-1.5 py-0.2 bg-white/20 text-white rounded text-[10px] font-black">
                {buyerEnquiries.length}
              </span>
            </button>

            <button
              onClick={() => handleTabChange('sweetspot')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === 'sweetspot'
                  ? 'bg-[#6d28d9] text-white shadow-sm shadow-[#6d28d9]/30'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              <Flame className="w-4 h-4 text-rose-400" />
              <span>Sweet Spot Lots (3–7 Days)</span>
              <span className="px-1.5 py-0.2 bg-white/20 text-white rounded text-[10px] font-black">
                {sweetSpotListings.length}
              </span>
            </button>
          </div>
        </div>

        {/* TAB 1: RECHARTS DATA VISUALIZATION COMPONENT */}
        {activeTab === 'trends' && (
          <div className="space-y-6">
            <BulkPriceTrendChart />

            {/* Quick action linking to Sweet Spot lots */}
            <div className="bg-gradient-to-r from-purple-50 via-rose-50 to-amber-50 rounded-3xl p-5 border border-purple-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#6d28d9] text-white flex items-center justify-center shrink-0 shadow-md">
                  <Sparkles className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Ready to act on the Sweet Spot window?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Currently <strong>{sweetSpotListings.length} batches</strong> are in the 3–7 day markdown zone with up to 78% margin recovery.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleTabChange('sweetspot')}
                className="px-5 py-2.5 bg-[#6d28d9] hover:bg-[#5b21b6] text-white rounded-xl text-xs font-black transition-colors shadow-xs shrink-0 flex items-center gap-1.5"
              >
                <span>View {sweetSpotListings.length} Sweet Spot Lots</span>
                <Flame className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: MY ENQUIRIES & INBOX */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Submitted Stock Enquiries ({buyerEnquiries.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Distributors receive instant WhatsApp & phone notification for these enquiries.
                </p>
              </div>

              <Link
                to="/"
                className="text-xs font-bold text-[#6d28d9] hover:underline flex items-center gap-1"
              >
                <span>Browse more lots</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {buyerEnquiries.length > 0 ? (
              <div className="space-y-3">
                {buyerEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <Link
                          to={`/listings/${enq.listing_id}`}
                          className="font-bold text-sm text-slate-900 hover:text-[#6d28d9] inline-flex items-center gap-1.5 group"
                        >
                          <span className="group-hover:underline">{enq.listing_title}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6d28d9]" />
                        </Link>
                        <span className="text-xs text-slate-400 block mt-0.5 font-mono">
                          Enquiry Ref: #{enq.id.substring(0, 8)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            enq.status === 'new'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : enq.status === 'contacted'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          Status: {enq.status}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {new Date(enq.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Your Proposed Bid / Note:
                      </span>
                      {enq.message}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>Submitted Contact: <strong>{enq.contact_phone}</strong></span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Seller will call or WhatsApp you directly to close the lot.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Inbox className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No Enquiries Sent Yet</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Browse our FMCG, pharma, and electronics lots and submit bids directly to liquidating sellers.
                </p>
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#6d28d9] hover:bg-[#5b21b6] text-white rounded-xl text-xs font-bold transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Explore Marketplace</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SWEET SPOT LOTS */}
        {activeTab === 'sweetspot' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#e11d48]" />
                  <h2 className="text-lg font-black text-slate-900">
                    Lots in the 3–7 Day Sweet Spot Window ({sweetSpotListings.length})
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Optimal compromise between maximum price markdown (72%–80% off) and adequate distribution sell-through runway.
                </p>
              </div>

              <span className="text-xs font-black text-[#6d28d9] bg-purple-50 px-3 py-1 rounded-full border border-purple-200 shrink-0">
                Peak Clearance Margin
              </span>
            </div>

            {sweetSpotListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {sweetSpotListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    onEnquire={handleOpenEnquiry}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <Flame className="w-12 h-12 text-rose-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Batches in 3–7 Day Window Right Now</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Check out the full marketplace to view upcoming near-expiry lots.
                </p>
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#6d28d9] hover:bg-[#5b21b6] text-white rounded-xl text-xs font-bold transition-colors"
                >
                  <span>View All Active Lots</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Enquiry Modal */}
      {selectedListingForEnquiry && (
        <EnquiryModal
          listing={selectedListingForEnquiry}
          isOpen={isEnquiryModalOpen}
          onClose={() => setIsEnquiryModalOpen(false)}
        />
      )}
    </div>
  );
};

export default BuyerDashboardPage;
