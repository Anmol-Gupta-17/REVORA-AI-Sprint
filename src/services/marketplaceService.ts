import { ProductListing, Order, ClearanceRecommendation, Seller } from '../types';
import { MOCK_LISTINGS } from '../data/mockListings';
import { MOCK_SELLERS } from '../data/sellers';
import { calculateExpiryScore } from '../lib/urgency';

const STORAGE_LISTINGS_KEY = 'deadstock_mock_listings_v4';
const STORAGE_ORDERS_KEY = 'deadstock_mock_orders_v4';

// In-memory or local-storage initialized listings store
function loadLocalListings(): ProductListing[] {
  if (typeof window === 'undefined') return MOCK_LISTINGS;
  const raw = localStorage.getItem(STORAGE_LISTINGS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return MOCK_LISTINGS;
    }
  }
  localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(MOCK_LISTINGS));
  return MOCK_LISTINGS;
}

function saveLocalListings(listings: ProductListing[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(listings));
  }
}

function loadLocalOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return [];
}

function saveLocalOrders(orders: Order[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  }
}

/**
 * Simulates network latency for realistic optimistic UI and skeleton testing
 */
const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

export const marketplaceService = {
  /**
   * Fetches product listings with optional search query, category, and sorting
   */
  async getListings(params?: {
    category?: string;
    query?: string;
    sortBy?: 'urgency' | 'expiry_buffer' | 'discount' | 'price_asc' | 'newest';
    onlyFlash?: boolean;
    urgentOnly?: boolean;
  }): Promise<ProductListing[]> {
    await delay(100);
    let results = [...loadLocalListings()];

    if (params?.category && params.category !== 'all') {
      results = results.filter((item) => item.category === params.category);
    }

    if (params?.urgentOnly) {
      // Score < 0.2
      results = results.filter((item) => {
        const { score } = calculateExpiryScore(item.expiryDate, item.shelfLifeDays);
        return score < 0.2;
      });
    }

    if (params?.onlyFlash) {
      results = results.filter((item) => item.flashPrice !== null);
    }

    if (params?.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      results = results.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.categoryLabel.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }

    if (params?.sortBy) {
      results.sort((a, b) => {
        if (params.sortBy === 'urgency') {
          const scoreA = calculateExpiryScore(a.expiryDate, a.shelfLifeDays).score;
          const scoreB = calculateExpiryScore(b.expiryDate, b.shelfLifeDays).score;
          return scoreA - scoreB;
        }
        if (params.sortBy === 'expiry_buffer') {
          const scoreA = calculateExpiryScore(a.expiryDate, a.shelfLifeDays).score;
          const scoreB = calculateExpiryScore(b.expiryDate, b.shelfLifeDays).score;
          return scoreB - scoreA;
        }
        if (params.sortBy === 'discount') {
          const discA = (a.mrp - a.askingPrice) / a.mrp;
          const discB = (b.mrp - b.askingPrice) / b.mrp;
          return discB - discA;
        }
        if (params.sortBy === 'price_asc') {
          return a.askingPrice - b.askingPrice;
        }
        return 0;
      });
    }

    return results;
  },

  /**
   * Fetches single listing details by ID
   */
  async getListingById(id: string): Promise<ProductListing | null> {
    await delay(80);
    const listings = loadLocalListings();
    return listings.find((item) => item.id === id) || null;
  },

  /**
   * Fetches listings created by a seller
   */
  async getSellerListings(sellerId: string): Promise<ProductListing[]> {
    await delay(100);
    const listings = loadLocalListings();
    return listings.filter((item) => item.sellerId === sellerId);
  },

  /**
   * Creates a new listing
   */
  async createListing(listingData: Omit<ProductListing, 'id'>): Promise<ProductListing> {
    await delay(150);
    const listings = loadLocalListings();
    const newListing: ProductListing = {
      ...listingData,
      id: `prod-${Date.now()}`,
    };
    const updated = [newListing, ...listings];
    saveLocalListings(updated);
    return newListing;
  },

  /**
   * Updates an existing listing
   */
  async updateListing(id: string, updates: Partial<ProductListing>): Promise<ProductListing> {
    await delay(120);
    const listings = loadLocalListings();
    let updatedItem: ProductListing | null = null;
    const updated = listings.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });
    saveLocalListings(updated);
    return updatedItem || listings[0];
  },

  /**
   * Marks a listing as sold/liquidated
   */
  async markListingSold(id: string): Promise<boolean> {
    await delay(100);
    const listings = loadLocalListings();
    const updated = listings.filter((item) => item.id !== id);
    saveLocalListings(updated);
    return true;
  },

  /**
   * Fetches seller Clearance Plan recommendations & 7-day schedule
   */
  async getClearancePlan(sellerId: string): Promise<{
    recommendations: ClearanceRecommendation[];
    kpis: { cashRecovered: number; stockCleared: number; marginProtected: number };
  }> {
    await delay(120);
    const listings = await this.getSellerListings(sellerId);

    // Compute recommendations based on expiry urgency
    const recommendations: ClearanceRecommendation[] = listings
      .slice(0, 4)
      .map((item, index) => {
        const { score } = calculateExpiryScore(item.expiryDate, item.shelfLifeDays);
        if (score < 0.1) {
          return {
            id: `rec-${item.id}`,
            listingId: item.id,
            listingTitle: item.title,
            strategy: 'Flash Sale' as const,
            discountSuggested: 65,
            reason: 'Critical: Under 10% shelf life left. 19:00 IST Flash Rush will maximize liquidation velocity.',
            projectedRecovery: Math.round(item.askingPrice * item.quantity * 0.85),
          };
        }
        if (score < 0.25) {
          return {
            id: `rec-${item.id}`,
            listingId: item.id,
            listingTitle: item.title,
            strategy: 'Wholesale Bulk' as const,
            discountSuggested: 50,
            reason: 'High stock volume expiring in 3 weeks. Offer 10+ pack lot bundle to institutional buyers.',
            projectedRecovery: Math.round(item.askingPrice * item.quantity * 0.9),
          };
        }
        return {
          id: `rec-${item.id}`,
          listingId: item.id,
          listingTitle: item.title,
          strategy: 'Price Drop' as const,
          discountSuggested: 40,
          reason: 'Steady consumer demand; a 15% markdown will double daily conversion rate.',
          projectedRecovery: Math.round(item.askingPrice * item.quantity),
        };
      });

    return {
      recommendations,
      kpis: {
        cashRecovered: 384500,  // INR
        stockCleared: 8420,     // Units
        marginProtected: 72,    // %
      },
    };
  },

  /**
   * Places an order and returns generated order tracking model
   */
  async placeOrder(payload: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> {
    await delay(200);
    const newOrder: Order = {
      ...payload,
      id: `ORD-${Date.now().toString().slice(-6)}`,
      status: 'placed',
      createdAt: new Date().toISOString(),
    };
    const orders = loadLocalOrders();
    saveLocalOrders([newOrder, ...orders]);
    return newOrder;
  },

  /**
   * Fetches order history
   */
  async getOrders(): Promise<Order[]> {
    await delay(100);
    return loadLocalOrders();
  },

  /**
   * Fetches single order by ID
   */
  async getOrderById(id: string): Promise<Order | null> {
    await delay(80);
    const orders = loadLocalOrders();
    return orders.find((o) => o.id === id) || null;
  },

  /**
   * Fetches verified sellers
   */
  async getSellers(): Promise<Seller[]> {
    return MOCK_SELLERS;
  },
};
