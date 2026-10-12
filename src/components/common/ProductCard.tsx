import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ProductListing } from '../../types';
import { ExpiryRing } from './ExpiryRing';
import { PriceTag } from './PriceTag';
import { QtyStepper } from './QtyStepper';
import { useCartStore } from '../../store/useCartStore';
import { calculateExpiryScore } from '../../lib/urgency';
import { Zap, ShieldCheck } from 'lucide-react';

export interface ProductCardProps {
  listing: ProductListing;
  isFlashLive?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  listing,
  isFlashLive = false,
}) => {
  const currentQty = useCartStore((state) => state.getItemQuantity(listing.id));
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const hasFlashPrice = listing.flashPrice !== null && listing.flashPrice !== undefined;
  const isFlashActive = isFlashLive && hasFlashPrice;
  const effectivePrice = isFlashActive ? listing.flashPrice! : listing.askingPrice;

  const { daysLeft } = calculateExpiryScore(listing.expiryDate, listing.shelfLifeDays);
  const isExpiringUrgent = daysLeft <= 2;
  const isStockLow = listing.quantity <= 60;

  const handleAdd = () => {
    addItem(listing, effectivePrice);
  };

  const handleIncrement = () => {
    updateQuantity(listing.id, currentQty + 1);
  };

  const handleDecrement = () => {
    updateQuantity(listing.id, currentQty - 1);
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="group relative bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden"
    >
      {/* Top Image Showcase */}
      <div className="relative h-36 sm:h-44 w-full bg-slate-50 flex items-center justify-center p-2.5 overflow-hidden border-b border-slate-100">
        <Link to={`/listings/${listing.id}`} className="w-full h-full flex items-center justify-center">
          <img
            src={listing.imageUrl}
            alt={listing.title}
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80';
            }}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Dynamic Expiry Ring in Top-Right Corner */}
        <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-xs p-1 rounded-full shadow-xs border border-slate-100">
          <ExpiryRing
            expiryDate={listing.expiryDate}
            shelfLifeDays={listing.shelfLifeDays}
            size="xs"
          />
        </div>

        {/* Live Flash Badge if active */}
        {isFlashActive && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-[#e11d48] text-white px-2 py-0.5 rounded-full text-[9px] font-black uppercase shadow-xs animate-pulse">
            <Zap className="w-2.5 h-2.5 fill-current" />
            <span>FLASH RATE</span>
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Urgency badges (Expires Today or Low Stock Tag) */}
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            {isExpiringUrgent ? (
              <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded uppercase animate-pulse">
                {daysLeft === 0 ? 'Expires Today' : `Expires in ${daysLeft}d`}
              </span>
            ) : isStockLow ? (
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded uppercase">
                Only {listing.quantity} left
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-slate-400 uppercase">
                {listing.categoryLabel}
              </span>
            )}
          </div>

          {/* Product Title */}
          <Link to={`/listings/${listing.id}`}>
            <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-tight group-hover:text-[#6d28d9] transition-colors">
              {listing.title}
            </h3>
          </Link>

          {/* Pack size & Unit */}
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            {listing.packSize}
          </p>
        </div>

        {/* Bottom Price & QtyStepper Section */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-end justify-between gap-2">
          {/* Price */}
          <PriceTag
            mrp={listing.mrp}
            askingPrice={listing.askingPrice}
            flashPrice={listing.flashPrice}
            isFlashActive={isFlashActive}
            size="sm"
          />

          {/* QtyStepper */}
          <QtyStepper
            quantity={currentQty}
            maxStock={listing.quantity}
            onAdd={handleAdd}
            onIncrement={handleIncrement}
            onDecrement={handleDecrement}
            size="sm"
          />
        </div>

        {/* Micro Seller Accreditation */}
        <div className="mt-2 pt-1 flex items-center justify-between text-[10px] text-slate-400">
          <span className="truncate">{listing.sellerName}</span>
          <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
