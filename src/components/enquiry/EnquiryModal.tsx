import React, { useState } from 'react';
import { Listing } from '../../types/marketplace.types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatCurrency } from '../../lib/urgency';
import { X, Send, Phone, User, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';

interface EnquiryModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({ listing, isOpen, onClose }) => {
  const { currentUser, submitEnquiry, flashSale } = useMarketplace();

  const [name, setName] = useState(currentUser?.full_name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [message, setMessage] = useState('');
  const [quantityWanted, setQuantityWanted] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen || !listing) return null;

  const isFlashActive = flashSale.isLive && listing.flash_price !== null;
  const activePrice = isFlashActive ? listing.flash_price! : listing.asking_price;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!phone.trim()) {
      setErrorMessage('Please enter your contact phone number.');
      return;
    }
    if (!message.trim()) {
      setErrorMessage('Please provide a message or procurement quantity.');
      return;
    }

    setIsSubmitting(true);
    const fullMessagePayload = `[Procurement Requirement: ${quantityWanted || 'Full Lot'}] ${message}`;

    const res = await submitEnquiry(listing.id, fullMessagePayload, phone);
    setIsSubmitting(false);

    if (res.success) {
      setSubmittedSuccess(true);
    } else {
      setErrorMessage(res.error || 'Failed to submit enquiry.');
    }
  };

  const handleClose = () => {
    setSubmittedSuccess(false);
    setErrorMessage('');
    setMessage('');
    setQuantityWanted('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h2 className="text-lg font-black text-slate-900">Direct Stock Enquiry</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enquire directly with the listing distributor or stockist
            </p>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {submittedSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Enquiry Dispatched!</h3>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Your procurement enquiry has been delivered to <strong>{listing.seller_name || 'the seller'}</strong>.
                They will contact you on <strong>{phone}</strong> shortly.
              </p>
              <div className="pt-4">
                <button
                  onClick={handleClose}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors"
                >
                  Close & Continue Browsing
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product summary snippet */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
                <img
                  src={listing.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200'}
                  alt={listing.title}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200';
                  }}
                  className="w-14 h-14 object-cover rounded-xl"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate">{listing.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-black text-slate-900">
                      {formatCurrency(activePrice)} <span className="text-[10px] font-normal text-slate-500">/ {listing.unit}</span>
                    </span>
                    {isFlashActive && (
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                        Flash Rate Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Available: {listing.quantity.toLocaleString()} {listing.unit}
                  </p>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Contact Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Name / Business Entity
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Traders / Metro Retail"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              {/* Quantity Interested */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity Required
                </label>
                <input
                  type="text"
                  value={quantityWanted}
                  onChange={(e) => setQuantityWanted(e.target.value)}
                  placeholder={`e.g. 200 ${listing.unit} or Entire Lot`}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Procurement Message / Price Offer *
                </label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details about your delivery destination, payment terms, or counter-offer..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 resize-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-[#86124e] hover:bg-[#720e41] text-white rounded-xl text-sm font-black tracking-wide transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting to Seller...' : 'Dispatch Purchase Enquiry'}</span>
                </button>
                <p className="text-[11px] text-center text-slate-400 mt-2">
                  No payment charged now. The seller will review your proposal and respond directly.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
