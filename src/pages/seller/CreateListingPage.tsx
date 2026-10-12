import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { uploadListingImage } from '../../lib/supabase';
import { ExpiryScoreRing } from '../../components/common/ExpiryScoreRing';
import { calculateExpiryScore, formatCurrency } from '../../lib/urgency';
import { ListingCategory } from '../../types/marketplace.types';
import {
  ArrowLeft,
  Upload,
  Calendar,
  Clock,
  DollarSign,
  Package,
  Layers,
  Sparkles,
  Zap,
  AlertCircle,
} from 'lucide-react';

const CATEGORIES: ListingCategory[] = [
  'FMCG',
  'Pharma',
  'Electronics',
  'Food & Beverage',
  'Cosmetics & Personal Care',
];

const PRESET_IMAGES = [
  { label: 'FMCG Packaged Goods', url: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&auto=format&fit=crop&q=80' },
  { label: 'Pharma & Meds', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80' },
  { label: 'Electronics & Gadgets', url: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&auto=format&fit=crop&q=80' },
  { label: 'Drinks & Snacks', url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=800&auto=format&fit=crop&q=80' },
  { label: 'Personal Care & Cosmetics', url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=800&auto=format&fit=crop&q=80' },
];

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, createListing } = useMarketplace();

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ListingCategory>('FMCG');
  const [quantity, setQuantity] = useState<number>(500);
  const [unit, setUnit] = useState('Cartons');
  const [mrp, setMrp] = useState<number>(1000);
  const [askingPrice, setAskingPrice] = useState<number>(450);
  const [flashPrice, setFlashPrice] = useState<string>('350');

  // Tomorrow's date + 45 days default
  const defaultExp = new Date();
  defaultExp.setDate(defaultExp.getDate() + 45);
  const [expiryDate, setExpiryDate] = useState<string>(defaultExp.toISOString().split('T')[0]);
  const [shelfLifeDays, setShelfLifeDays] = useState<number>(180);

  // Image upload
  const [imageUrl, setImageUrl] = useState<string>(PRESET_IMAGES[0].url);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Live computed score for instant preview
  const liveScore = calculateExpiryScore(expiryDate, shelfLifeDays);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setErrorMessage('');

    const userId = currentUser?.id || 'demo-seller';
    const { url, error } = await uploadListingImage(file, userId);
    setIsUploadingImage(false);

    if (error) {
      setErrorMessage(`Image upload notice: ${error.message}`);
    } else if (url) {
      setImageUrl(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim() || !description.trim()) {
      setErrorMessage('Please fill in title and description.');
      return;
    }
    if (mrp <= 0 || askingPrice <= 0) {
      setErrorMessage('MRP and Asking Price must be greater than zero.');
      return;
    }
    if (askingPrice > mrp) {
      setErrorMessage('Asking price should not exceed MRP for clearance stock.');
      return;
    }
    if (!expiryDate) {
      setErrorMessage('Please select a valid expiry date.');
      return;
    }
    if (shelfLifeDays <= 0) {
      setErrorMessage('Shelf life days must be greater than zero.');
      return;
    }

    setIsSubmitting(true);
    const parsedFlash = flashPrice && Number(flashPrice) > 0 ? Number(flashPrice) : null;

    const res = await createListing({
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
      image_url: imageUrl,
    });

    setIsSubmitting(false);

    if (res.success) {
      navigate('/seller/dashboard');
    } else {
      setErrorMessage(res.error || 'Failed to publish listing.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          to="/seller/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Seller Dashboard</span>
        </Link>

        {/* Page Header */}
        <div className="mb-6">
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
            New Clearance Listing
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            Post Near-Expiry DeadStock Batch
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Specify batch expiry date and total shelf life. The system dynamically computes the circular SVG urgency score for buyers.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card 1: Core Product & Category */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">
              1. Product Identification
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Batch Listing Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Dettol Antiseptic Liquid 500ml Master Cartons"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Product Category / Sector *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ListingCategory)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 bg-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Available Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Packaging Unit *
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Cartons / Boxes"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Description & Storage Condition *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention storage condition (e.g. ambient/refrigerated), packaging seals, batch COA certificate, or minimum order requirement."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 resize-none"
              />
            </div>
          </div>

          {/* Card 2: Expiry Urgency & Shelf Life with Real-Time SVG Preview */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">
                2. Expiry Timeline & Urgency Ring
              </h2>
              <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                Auto-calculated SVG Ring
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Batch Expiry Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Total Manufactured Shelf Life (Days) *</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={shelfLifeDays}
                    onChange={(e) => setShelfLifeDays(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    e.g. 180 for 6 months, 365 for 1 year, 730 for 2 years
                  </p>
                </div>
              </div>

              {/* Real-time SVG Ring Preview Box */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex flex-col items-center text-center justify-center">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Live Expiry Score Preview
                </span>
                <ExpiryScoreRing
                  expiryDate={expiryDate}
                  shelfLifeDays={shelfLifeDays}
                  size="lg"
                  showDetails={true}
                />
                <div className="mt-3 text-[11px] text-slate-500">
                  Calculated score: <strong className="text-slate-800">{liveScore.score.toFixed(3)}</strong>
                  <span className="block mt-0.5 font-medium">
                    {liveScore.score > 0.5 && '🟢 Green (> 0.5): Healthy Buffer'}
                    {liveScore.score >= 0.2 && liveScore.score <= 0.5 && '🟠 Amber (0.2 - 0.5): Expiring Soon'}
                    {liveScore.score < 0.2 && '🔴 Red (< 0.2): Critical Urgency'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Pricing & Flash Price Window */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">
              3. Clearance Pricing & Flash Hour
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Original MRP (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={mrp}
                  onChange={(e) => setMrp(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Asking Clearance Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Flash Price (₹) (Optional)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={flashPrice}
                  onChange={(e) => setFlashPrice(e.target.value)}
                  placeholder="Applies 19:00-20:00 IST"
                  className="w-full px-3.5 py-2.5 text-sm border border-amber-200 bg-amber-50/40 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900 font-bold"
                />
                <span className="text-[10px] text-amber-700 mt-1 block">
                  Only active during 19:00 - 20:00 IST daily window.
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Product Image (Supabase Storage upload or presets) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">
              4. Batch Photo & Storage Bucket
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-3">
                {/* Upload to Supabase Storage bucket listing-images */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Upload Batch Photo to Supabase Storage (`listing-images`)
                  </label>
                  <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700 transition-colors">
                    <Upload className="w-4 h-4 text-amber-600" />
                    <span>{isUploadingImage ? 'Uploading to Supabase...' : 'Choose image file to upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Or choose from preset mock images */}
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Or Select Category Sample Stock Photo:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_IMAGES.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
                          imageUrl === preset.url
                            ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Image URL fallback */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              {/* Photo Preview */}
              <div className="md:col-span-4 flex flex-col items-center">
                <div className="w-36 h-36 rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                  <img
                    src={imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300'}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1">Image Preview</span>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/seller/dashboard"
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="px-6 py-2.5 bg-[#86124e] hover:bg-[#720e41] text-white rounded-xl text-xs font-black tracking-wide shadow-md transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              <span>{isSubmitting ? 'Publishing to Postgres...' : 'Publish Listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
