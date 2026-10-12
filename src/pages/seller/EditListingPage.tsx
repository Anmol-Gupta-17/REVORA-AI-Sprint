import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { ExpiryScoreRing } from '../../components/common/ExpiryScoreRing';
import { calculateExpiryScore } from '../../lib/urgency';
import { ListingCategory, ListingStatus } from '../../types/marketplace.types';
import { ArrowLeft, AlertCircle, Save } from 'lucide-react';

const CATEGORIES: ListingCategory[] = [
  'FMCG',
  'Pharma',
  'Electronics',
  'Food & Beverage',
  'Cosmetics & Personal Care',
];

export const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings, updateListing } = useMarketplace();

  const listing = listings.find((item) => item.id === id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ListingCategory>('FMCG');
  const [quantity, setQuantity] = useState<number>(0);
  const [unit, setUnit] = useState('');
  const [mrp, setMrp] = useState<number>(0);
  const [askingPrice, setAskingPrice] = useState<number>(0);
  const [flashPrice, setFlashPrice] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [shelfLifeDays, setShelfLifeDays] = useState<number>(180);
  const [status, setStatus] = useState<ListingStatus>('active');
  const [imageUrl, setImageUrl] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (listing) {
      setTitle(listing.title);
      setDescription(listing.description);
      setCategory(listing.category as ListingCategory);
      setQuantity(listing.quantity);
      setUnit(listing.unit);
      setMrp(listing.mrp);
      setAskingPrice(listing.asking_price);
      setFlashPrice(listing.flash_price ? String(listing.flash_price) : '');
      setExpiryDate(listing.expiry_date);
      setShelfLifeDays(listing.shelf_life_days);
      setStatus(listing.status);
      setImageUrl(listing.image_url || '');
    }
  }, [listing]);

  if (!listing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold text-slate-800">Listing Not Found</h2>
        <Link to="/seller/dashboard" className="mt-4 text-xs font-bold text-amber-600 underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const liveScore = calculateExpiryScore(expiryDate, shelfLifeDays);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    setIsSubmitting(true);
    const parsedFlash = flashPrice && Number(flashPrice) > 0 ? Number(flashPrice) : null;

    const res = await updateListing(listing.id, {
      title,
      description,
      category,
      quantity,
      unit,
      mrp,
      asking_price: askingPrice,
      flash_price: parsedFlash,
      expiry_date: expiryDate,
      shelf_life_days: shelfLifeDays,
      status,
      image_url: imageUrl,
    });

    setIsSubmitting(false);

    if (res.success) {
      navigate('/seller/dashboard');
    } else {
      setErrorMessage(res.error || 'Failed to update listing.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link
          to="/seller/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">Edit Batch Listing</h1>
          <p className="text-xs text-slate-500 mt-1">
            Update pricing, remaining stock, or mark listing as sold.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ListingCategory)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white outline-none text-slate-900"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ListingStatus)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white outline-none text-slate-900 font-bold"
                >
                  <option value="active">Active</option>
                  <option value="sold">Sold Out</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">MRP (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={mrp}
                  onChange={(e) => setMrp(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Asking Price (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none text-slate-900 font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Flash Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={flashPrice}
                  onChange={(e) => setFlashPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 text-sm border border-amber-200 bg-amber-50/50 rounded-xl outline-none text-slate-900 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none text-slate-900 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Shelf Life (Days)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={shelfLifeDays}
                  onChange={(e) => setShelfLifeDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none text-slate-900"
                />
              </div>
            </div>

            {/* Score ring preview */}
            <div className="p-3 bg-slate-50 rounded-2xl flex items-center gap-3">
              <ExpiryScoreRing expiryDate={expiryDate} shelfLifeDays={shelfLifeDays} size="sm" />
              <span className="text-xs text-slate-600">
                Current Urgency Score: <strong>{liveScore.score.toFixed(3)}</strong> ({liveScore.badgeLabel})
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none text-slate-900"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Link
              to="/seller/dashboard"
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#86124e] hover:bg-[#720e41] text-white rounded-xl text-xs font-black tracking-wide transition-all flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving Changes...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
