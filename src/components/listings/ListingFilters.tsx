import React from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, Filter } from 'lucide-react';

interface ListingFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  sortBy: string;
  onSortByChange: (sortBy: string) => void;
  onlyFlashEligible: boolean;
  onOnlyFlashEligibleChange: (val: boolean) => void;
  totalCount: number;
}

const CATEGORIES = [
  'All',
  'FMCG',
  'Pharma',
  'Electronics',
  'Food & Beverage',
  'Cosmetics & Personal Care',
];

export const ListingFilters: React.FC<ListingFiltersProps> = ({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortByChange,
  onlyFlashEligible,
  onOnlyFlashEligibleChange,
  totalCount,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm mb-6 space-y-4">
      {/* Top row: Search input + Sort dropdown + Flash toggle */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search FMCG, Pharma, Electronics lots, brand, or SKU..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-slate-900 placeholder-slate-400"
          />
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="urgency">Expiry Urgency (Most Urgent)</option>
              <option value="expiry_green">Expiry (Safest First)</option>
              <option value="discount">Discount (% Highest)</option>
              <option value="price_asc">Price (Low to High)</option>
              <option value="newest">Newly Listed</option>
            </select>
          </div>

          {/* Flash sale only toggle */}
          <button
            onClick={() => onOnlyFlashEligibleChange(!onlyFlashEligible)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
              onlyFlashEligible
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>⚡ Flash Eligible</span>
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Sector:
          </span>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Results counter */}
        <span className="text-xs font-medium text-slate-500">
          Showing <strong className="text-slate-900 font-bold">{totalCount}</strong> near-expiry batches
        </span>
      </div>
    </div>
  );
};
