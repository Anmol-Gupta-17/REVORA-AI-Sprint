import React from 'react';
import { Link } from 'react-router-dom';
import { Listing } from '../../types/marketplace.types';
import { ExpiryScoreRing } from '../common/ExpiryScoreRing';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatCurrency } from '../../lib/urgency';
import { Zap, Package, Calendar, Plus, ShieldCheck, Edit3 } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
  onEnquire?: (listing: Listing) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, onEnquire }) => {
  const { flashSale, currentUser } = useMarketplace();
  const isFlashLive = flashSale.isLive;

  // Active price determination
  const hasFlashPrice = listing.flash_price !== null && listing.flash_price !== undefined;
  const isFlashActive = isFlashLive && hasFlashPrice;
  const currentPrice = isFlashActive ? listing.flash_price! : listing.asking_price;

  // Calculate discount percentage from MRP
  const discountFromMrp = Math.round(((listing.mrp - currentPrice) / listing.mrp) * 100);

  const isOwner = currentUser && currentUser.id === listing.seller_id;

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
      {/* Top Image Box with Instamart-style Discount Tag + SVG Expiry Ring */}
      <div className="relative h-44 sm:h-48 w-full bg-white flex items-center justify-center p-3 border-b border-slate-100 overflow-hidden">
        {/* Product image */}
        <img
          src={
            listing.image_url ||
            'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80'
          }
          alt={listing.title}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80';
          }}
        />

        {/* Instamart-style Orange Discount Badge in Top-Left */}
        {discountFromMrp > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-[#e45a27] text-white px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider shadow-xs">
            {discountFromMrp}% OFF
          </div>
        )}

        {/* SVG Circular Expiry Score Ring in Top-Right */}
        <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-xs p-1 rounded-full shadow-xs border border-slate-100">
          <ExpiryScoreRing
            expiryDate={listing.expiry_date}
            shelfLifeDays={listing.shelf_life_days}
            size="sm"
          />
        </div>

        {/* Live Flash Ribbon */}
        {isFlashActive && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-[#86124e] text-white px-2 py-0.5 rounded-full text-[10px] font-black shadow-xs animate-pulse">
            <Zap className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
            <span>FLASH PRICE</span>
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Expiry date mini row */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
              {listing.category}
            </span>
            <span className="flex items-center gap-1 font-medium text-slate-500">
              <Calendar className="w-3 h-3 text-slate-400" />
              Exp: {listing.expiry_date}
            </span>
          </div>

          {/* Product Title */}
          <Link to={`/listings/${listing.id}`}>
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-[#86124e] transition-colors">
              {listing.title}
            </h3>
          </Link>

          {/* Volume / Quantity Unit (like '240 ml' in Instamart) */}
          <p className="text-xs text-slate-500 font-medium mt-1">
            {listing.quantity.toLocaleString()} {listing.unit}
          </p>
        </div>

        {/* Price & Action Button Row (Instamart style) */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-end justify-between gap-2">
          {/* Price block */}
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className={`text-base font-black ${isFlashActive ? 'text-[#86124e]' : 'text-slate-900'}`}>
                {formatCurrency(currentPrice)}
              </span>
              <span className="text-[11px] text-slate-400 line-through">
                {formatCurrency(listing.mrp)}
              </span>
            </div>

            {/* Flash price teaser when outside window */}
            {!isFlashLive && hasFlashPrice && (
              <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5 mt-0.5">
                <Zap className="w-2.5 h-2.5 text-amber-500" />
                ₹{listing.flash_price} at 19:00 IST
              </span>
            )}
          </div>

          {/* Instamart-style Green "ENQUIRE +" / "ADD" Action Button */}
          {isOwner ? (
            <Link
              to={`/seller/edit/${listing.id}`}
              className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              <span>MANAGE</span>
            </Link>
          ) : (
            <button
              onClick={() => onEnquire?.(listing)}
              className="px-3.5 py-1.5 rounded-lg border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 text-xs font-black tracking-wide uppercase transition-all shadow-2xs active:scale-95 flex items-center gap-1 cursor-pointer"
            >
              <span>ENQUIRE</span>
              <Plus className="w-3.5 h-3.5 text-emerald-600" />
            </button>
          )}
        </div>

        {/* Subtle Seller Accreditation Footer */}
        <div className="mt-2 pt-1 flex items-center justify-between text-[10px] text-slate-400">
          <span className="truncate">By {listing.seller_name || 'Verified Distributor'}</span>
          <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
        </div>
      </div>
    </div>
  );
};
