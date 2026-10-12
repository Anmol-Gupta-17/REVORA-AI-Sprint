import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SearchHistoryState {
  recentKeywords: string[];
  recentCategories: string[];
  addKeyword: (keyword: string) => void;
  addCategory: (category: string) => void;
  removeKeyword: (keyword: string) => void;
  clearHistory: () => void;
}

export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set) => ({
      recentKeywords: ['Maggi', 'Dettol', 'Britannia', 'Vitamin C', 'Earbuds'],
      recentCategories: ['snacks', 'pharma', 'beverages'],

      addKeyword: (keyword) => {
        const clean = keyword.trim();
        if (!clean) return;
        set((state) => {
          const filtered = state.recentKeywords.filter((k) => k.toLowerCase() !== clean.toLowerCase());
          return { recentKeywords: [clean, ...filtered].slice(0, 8) };
        });
      },

      addCategory: (category) => {
        set((state) => {
          const filtered = state.recentCategories.filter((c) => c !== category);
          return { recentCategories: [category, ...filtered].slice(0, 5) };
        });
      },

      removeKeyword: (keyword) => {
        set((state) => ({
          recentKeywords: state.recentKeywords.filter((k) => k !== keyword),
        }));
      },

      clearHistory: () => {
        set({ recentKeywords: [], recentCategories: [] });
      },
    }),
    {
      name: 'deadstock_search_history',
    }
  )
);
