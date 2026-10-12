import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { ExpiryScoreRing } from '../../components/common/ExpiryScoreRing';
import { formatCurrency } from '../../lib/urgency';
import {
  PlusCircle,
  Package,
  Inbox,
  CheckCircle2,
  Clock,
  Phone,
  ExternalLink,
  Edit,
  Tag,
  AlertCircle,
  Zap,
} from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const {
    currentUser,
    sellerListings,
    sellerEnquiries,
    markAsSold,
    updateEnquiryStatus,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'listings' | 'inbox'>('listings');
  const [markingSoldId, setMarkingSoldId] = useState<string | null>(null);

  const activeCount = sellerListings.filter((l) => l.status === 'active').length;
  const soldCount = sellerListings.filter((l) => l.status === 'sold').length;
  const newEnquiriesCount = sellerEnquiries.filter((e) => e.status === 'new').length;

  const handleMarkSold = async (id: string) => {
    setMarkingSoldId(id);
    await markAsSold(id);
    setMarkingSoldId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Title and Create Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                Seller Control Center
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {currentUser?.full_name || 'Apex Distributors'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Inventory & Enquiries Dashboard
            </h1>
          </div>

          <Link
            to="/seller/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#86124e] hover:bg-[#720e41] text-white text-xs font-bold shadow-md shadow-[#86124e]/20 transition-all hover:-translate-y-0.5"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            <span>Post New DeadStock Batch</span>
          </Link>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-semibold">Active Lots</span>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">{activeCount}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-semibold">Sold & Liquidated</span>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">{soldCount}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-semibold">Buyer Enquiries</span>
              <h3 className="text-2xl font-black text-slate-900 mt-0.5">
                {sellerEnquiries.length}
                {newEnquiriesCount > 0 && (
                  <span className="ml-2 text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                    {newEnquiriesCount} new
                  </span>
                )}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Inbox className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 mb-6">
          <button
            onClick={() => setActiveTab('listings')}
            className={`flex items-center gap-2 pb-3 px-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'listings'
                ? 'border-[#86124e] text-[#86124e]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Listings ({sellerListings.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('inbox')}
            className={`flex items-center gap-2 pb-3 px-2 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'inbox'
                ? 'border-[#86124e] text-[#86124e]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Enquiry Inbox ({sellerEnquiries.length})</span>
            {newEnquiriesCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            )}
          </button>
        </div>

        {/* TAB 1: LISTINGS DASHBOARD */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            {sellerListings.length > 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">Batch Product</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Stock</th>
                        <th className="py-3.5 px-4">Expiry Health (Score)</th>
                        <th className="py-3.5 px-4">Pricing</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sellerListings.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                          {/* Title + Photo */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  item.image_url ||
                                  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120'
                                }
                                alt={item.title}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src =
                                    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120';
                                }}
                                className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200"
                              />
                              <div className="min-w-0 max-w-xs">
                                <Link
                                  to={`/listings/${item.id}`}
                                  className="font-bold text-slate-900 hover:text-amber-600 truncate block text-xs"
                                >
                                  {item.title}
                                </Link>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  ID: {item.id.substring(0, 8)}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                              {item.category}
                            </span>
                          </td>

                          {/* Stock Volume */}
                          <td className="py-3.5 px-4 font-semibold text-slate-800">
                            {item.quantity.toLocaleString()} {item.unit}
                          </td>

                          {/* Expiry Health Score SVG Ring */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <ExpiryScoreRing
                                expiryDate={item.expiry_date}
                                shelfLifeDays={item.shelf_life_days}
                                size="sm"
                              />
                              <span className="text-[11px] text-slate-500 font-medium">
                                Exp: {item.expiry_date}
                              </span>
                            </div>
                          </td>

                          {/* Pricing */}
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900">
                                {formatCurrency(item.asking_price)}
                              </span>
                              <span className="text-[10px] text-slate-400 line-through">
                                MRP {formatCurrency(item.mrp)}
                              </span>
                              {item.flash_price && (
                                <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-0.5">
                                  <Zap className="w-2.5 h-2.5" />
                                  Flash: {formatCurrency(item.flash_price)}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                item.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                to={`/seller/edit/${item.id}`}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Edit Listing"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Link>

                              {item.status === 'active' && (
                                <button
                                  onClick={() => handleMarkSold(item.id)}
                                  disabled={markingSoldId === item.id}
                                  className="px-2.5 py-1 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition-colors"
                                >
                                  {markingSoldId === item.id ? 'Updating...' : 'Mark Sold'}
                                </button>
                              )}

                              <Link
                                to={`/listings/${item.id}`}
                                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                                title="View Public Listing"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Listings Created Yet</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  List your near-expiry FMCG, pharma, or electronics batches to recover tied-up capital.
                </p>
                <Link
                  to="/seller/create"
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create First Listing</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BUYER ENQUIRY INBOX */}
        {activeTab === 'inbox' && (
          <div className="space-y-4">
            {sellerEnquiries.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {sellerEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className={`bg-white rounded-2xl border p-5 transition-all shadow-xs ${
                      enq.status === 'new'
                        ? 'border-amber-300 ring-1 ring-amber-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {enq.buyer_name || 'Interested Buyer'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              enq.status === 'new'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : enq.status === 'contacted'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 mt-0.5 block">
                          Interested in:{' '}
                          <Link
                            to={`/listings/${enq.listing_id}`}
                            className="font-semibold text-slate-800 hover:text-amber-600 underline"
                          >
                            {enq.listing_title}
                          </Link>
                        </span>
                      </div>

                      {/* Contact Phone & Timestamp */}
                      <div className="flex items-center gap-3">
                        <a
                          href={`tel:${enq.contact_phone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-200 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{enq.contact_phone}</span>
                        </a>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {new Date(enq.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Message Body */}
                    <div className="mt-3.5 text-xs text-slate-700 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 leading-relaxed font-normal">
                      {enq.message}
                    </div>

                    {/* Status Toggle Actions */}
                    <div className="mt-3.5 flex items-center justify-end gap-2 text-xs">
                      <span className="text-slate-400 font-medium">Update Status:</span>
                      <button
                        onClick={() => updateEnquiryStatus(enq.id, 'contacted')}
                        className={`px-2.5 py-1 rounded-lg font-bold border transition-colors ${
                          enq.status === 'contacted'
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Contacted
                      </button>
                      <button
                        onClick={() => updateEnquiryStatus(enq.id, 'closed')}
                        className={`px-2.5 py-1 rounded-lg font-bold border transition-colors ${
                          enq.status === 'closed'
                            ? 'bg-slate-800 text-white border-slate-800'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Deal Closed
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Inbox is Clean</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  When registered buyers enquire about your stock batches, their leads and contact numbers will appear here.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
