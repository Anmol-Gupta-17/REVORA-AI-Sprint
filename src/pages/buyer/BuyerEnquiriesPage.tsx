import React from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { MessageSquare, ArrowLeft, ExternalLink, Clock, Phone, Building } from 'lucide-react';

export const BuyerEnquiriesPage: React.FC = () => {
  const { buyerEnquiries, currentUser } = useMarketplace();

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Marketplace</span>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
              Buyer Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              My Stock Inquiries
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Track responses from sellers regarding your near-expiry procurement bids.
            </p>
          </div>

          <span className="text-xs font-bold text-slate-700 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-xs">
            {buyerEnquiries.length} Enquiries Submitted
          </span>
        </div>

        {buyerEnquiries.length > 0 ? (
          <div className="space-y-4">
            {buyerEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <Link
                      to={`/listings/${enq.listing_id}`}
                      className="font-bold text-sm text-slate-900 hover:text-amber-600 inline-flex items-center gap-1"
                    >
                      <span>{enq.listing_title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                    <span className="text-xs text-slate-400 block mt-0.5 font-mono">
                      Ref ID: {enq.id.substring(0, 8)}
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
                    Your Sent Message:
                  </span>
                  {enq.message}
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Submitted Phone: <strong>{enq.contact_phone}</strong></span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Seller will call or WhatsApp you directly
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Enquiries Sent Yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Browse the catalog of FMCG, pharma, and electronics batches and send direct purchase enquiries to sellers.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
            >
              <span>Explore Marketplace</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
