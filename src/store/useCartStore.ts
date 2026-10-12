import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, ProductListing } from '../types';

interface CartState {
  items: CartItem[];
  addItem: (listing: ProductListing, unitPrice?: number) => boolean;
  removeItem: (listingId: string) => void;
  updateQuantity: (listingId: string, quantity: number) => boolean;
  clearCart: () => void;
  getItemQuantity: (listingId: string) => number;
  getTotalCount: () => number;
  getTotalPrice: () => number;
  getTotalMrp: () => number;
  getTotalSavings: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (listing: ProductListing, customPrice?: number) => {
        const { items } = get();
        const existing = items.find((i) => i.listing.id === listing.id);
        const currentQty = existing ? existing.quantity : 0;

        // Stock limit guard: cannot exceed available stock
        if (currentQty >= listing.quantity) {
          return false;
        }

        const effectivePrice = customPrice ?? listing.askingPrice;

        if (existing) {
          set({
            items: items.map((i) =>
              i.listing.id === listing.id
                ? { ...i, quantity: i.quantity + 1, unitPrice: effectivePrice }
                : i
            ),
          });
        } else {
          set({
            items: [...items, { listing, quantity: 1, unitPrice: effectivePrice }],
          });
        }
        return true;
      },

      removeItem: (listingId: string) => {
        set((state) => ({
          items: state.items.filter((i) => i.listing.id !== listingId),
        }));
      },

      updateQuantity: (listingId: string, targetQty: number) => {
        const { items } = get();
        const item = items.find((i) => i.listing.id === listingId);
        if (!item) return false;

        if (targetQty <= 0) {
          set({ items: items.filter((i) => i.listing.id !== listingId) });
          return true;
        }

        // Enforce maximum available inventory
        const validQty = Math.min(targetQty, item.listing.quantity);
        set({
          items: items.map((i) =>
            i.listing.id === listingId ? { ...i, quantity: validQty } : i
          ),
        });
        return validQty === targetQty;
      },

      clearCart: () => set({ items: [] }),

      getItemQuantity: (listingId: string) => {
        const item = get().items.find((i) => i.listing.id === listingId);
        return item ? item.quantity : 0;
      },

      getTotalCount: () => {
        return get().items.reduce((acc, curr) => acc + curr.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((acc, curr) => acc + curr.unitPrice * curr.quantity, 0);
      },

      getTotalMrp: () => {
        return get().items.reduce((acc, curr) => acc + curr.listing.mrp * curr.quantity, 0);
      },

      getTotalSavings: () => {
        const totalMrp = get().getTotalMrp();
        const totalPaid = get().getTotalPrice();
        return Math.max(0, totalMrp - totalPaid);
      },
    }),
    {
      name: 'deadstock_quick_cart',
    }
  )
);
