import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext';
import { ExpiryScoreRing } from '../components/common/ExpiryScoreRing';
import { calculateExpiryScore, formatCurrency } from '../lib/urgency';
import { FlashSaleBanner } from '../components/common/FlashSaleBanner';
import {
  ArrowLeft,
  Calendar,
  Package,
  ShieldCheck,
  Zap,
  Building,
  Phone,
  Send,
  CheckCircle,
  AlertCircle,
  Clock,
  Layers,
} from 'lucide-react';

export const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { listings, flashSale, currentUser, submitEnquiry } = useMarketplace();

  const listing = listings.find((item) => item.id === id);

  // Enquiry form state
  const [buyerName, setBuyerName] = useState(currentUser?.full_name || '');
  const [buyerPhone, setBuyerPhone] = useState(currentUser?.phone || '');
  const [message, setMessage] = useState('');
  const [quantityDesired, setQuantityDesired] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!listing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-black text-slate-800">Listing Not Found</h2>
        <p className="text-sm text-slate-500 mt-2">
          The requested deadstock batch may have been removed or marked as sold.
        </p>
        <Link
          to="/"
          className="mt-4 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold inline-flex items-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Marketplace</span>
        </Link>
      </div>
    );
  }

  const { isLive } = flashSale;
  const hasFlashPrice = listing.flash_price !== null && listing.flash_price !== undefined;
  const isFlashActive = isLive && hasFlashPrice;
  const activePrice = isFlashActive ? listing.flash_price! : listing.asking_price;

  const discountPercent = Math.round(((listing.mrp - activePrice) / listing.mrp) * 100);
  const totalBatchValue = activePrice * listing.quantity;
  const totalMrpValue = listing.mrp * listing.quantity;
  const totalSavings = totalMrpValue - totalBatchValue;

  const expiryMeta = calculateExpiryScore(listing.expiry_date, listing.shelf_life_days);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!buyerPhone.trim()) {
      setErrorMessage('Please provide a valid contact phone number.');
      return;
    }
    if (!message.trim()) {
      setErrorMessage('Please state your enquiry message or delivery requirement.');
      return;
    }

    setIsSubmitting(true);
    const enrichedMessage = `[Wanted: ${quantityDesired || 'Entire Batch'}] ${message}`;
    const res = await submitEnquiry(listing.id, enrichedMessage, buyerPhone);
    setIsSubmitting(false);

    if (res.success) {
      setSubmittedSuccess(true);
    } else {
      setErrorMessage(res.error || 'Failed to submit enquiry.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <FlashSaleBanner />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Lots</span>
          </Link>
        </div>

        {/* 2-Column Product Specs & Enquiry Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Photos, Ring Details, Product Info */}
          <div className="lg:col-span-7 space-y-6">
            {/* Image Showcase */}
            <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-sm aspect-video sm:aspect-[16/10]">
              <img
                src={
                  listing.image_url ||
                  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80'
                }
                alt={listing.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80';
                }}
                className="w-full h-full object-cover"
              />

              {/* Status & Category overlay */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/20">
                  {listing.category}
                </span>
                {isFlashActive && (
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-rose-600 text-white shadow-md animate-pulse flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Flash Sale Active</span>
                  </span>
                )}
              </div>
            </div>

            {/* Title & Core Meta */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {listing.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-medium">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>Expiry Date: <strong className="text-slate-900 font-bold">{listing.expiry_date}</strong></span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Total Shelf Life: <strong className="text-slate-900 font-bold">{listing.shelf_life_days} days</strong></span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Package className="w-4 h-4 text-slate-400" />
                  <span>Available Lot: <strong className="text-slate-900 font-bold">{listing.quantity.toLocaleString()} {listing.unit}</strong></span>
                </div>
              </div>

              {/* Computed Expiry Urgency Ring Deep-Dive */}
              <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <ExpiryScoreRing
                    expiryDate={listing.expiry_date}
                    shelfLifeDays={listing.shelf_life_days}
                    size="lg"
                  />
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Runtime Expiry Health Score
                    </span>
                    <h4 className="text-base font-black text-slate-900 mt-0.5">
                      {expiryMeta.badgeLabel}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Computed strictly as <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-800 font-mono text-[11px]">days_left ({expiryMeta.daysLeft}) / shelf_life_days ({listing.shelf_life_days}) = {expiryMeta.score.toFixed(3)}</code>
                    </p>
                  </div>
                </div>
              </div>

              {/* Detailed Description */}
              <div className="mt-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Batch & Storage Specifications
                </h3>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {listing.description}
                </p>
              </div>

              {/* Seller Trust Card */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {listing.seller_name || 'Verified Distributor Partner'}
                    </h4>
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Postgres RLS Verified Profile
                    </span>
                  </div>
                </div>

                <span className="text-xs font-mono text-slate-400">
                  Lot ID: {listing.id.substring(0, 8)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Pricing Breakdown & Direct Enquiry Form */}
          <div className="lg:col-span-5 space-y-6 sticky top-24">
            {/* Price Box */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Lot Unit Pricing
                </span>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  {discountPercent}% Below MRP
                </span>
              </div>

              {/* Price Numbers */}
              <div className="mt-3 flex items-baseline gap-2">
                <span className={`text-3xl font-black ${isFlashActive ? 'text-rose-600' : 'text-slate-900'}`}>
                  {formatCurrency(activePrice)}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  per {listing.unit}
                </span>
              </div>

              <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                <span className="line-through">Original MRP {formatCurrency(listing.mrp)}</span>
                {hasFlashPrice && !isFlashActive && (
                  <span className="text-amber-700 font-semibold flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    Flash: {formatCurrency(listing.flash_price!)} (19:00-20:00 IST)
                  </span>
                )}
              </div>

              {/* Total batch estimate calculation */}
              <div className="mt-5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Batch Volume:</span>
                  <span className="font-bold text-slate-900">{listing.quantity.toLocaleString()} {listing.unit}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Lot Value:</span>
                  <span className="font-black text-slate-900">{formatCurrency(totalBatchValue)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold pt-1 border-t border-slate-200/60">
                  <span>Estimated Total Savings:</span>
                  <span>{formatCurrency(totalSavings)}</span>
                </div>
              </div>
            </div>

            {/* Direct Enquiry Card */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-600" />
                <span>Submit Procurement Enquiry</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Direct buyer lead recorded in Postgres <code className="text-slate-700 font-semibold">enquiries</code> table.
              </p>

              {submittedSuccess ? (
                <div className="mt-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-bold text-emerald-900">Enquiry Dispatched</h4>
                  <p className="text-xs text-emerald-700">
                    The seller will receive this inquiry in their dashboard and connect via phone.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3.5">
                  {errorMessage && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Buyer Name / Company *
                    </label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="e.g. Ramesh Trading Co."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Contact Phone *
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Required Quantity
                    </label>
                    <input
                      type="text"
                      value={quantityDesired}
                      onChange={(e) => setQuantityDesired(e.target.value)}
                      placeholder={`e.g. 500 ${listing.unit} or Entire Batch`}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Message & Proposed Terms *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify your delivery location, payment schedule, or negotiable terms..."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 bg-[#86124e] hover:bg-[#720e41] text-white rounded-xl text-xs font-black tracking-wide transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Sending Enquiry...' : 'Contact Seller Directly'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
