export type UserRole = 'buyer' | 'seller';

export type CommerceMode = 'B2B' | 'B2C';

export type CategorySlug =
  | 'grocery'
  | 'snacks'
  | 'beverages'
  | 'pharma'
  | 'personal-care'
  | 'electronics'
  | 'household';

export interface Category {
  id: CategorySlug;
  name: string;
  iconName: string;
  badge?: string;
  colorBg: string;
}

export interface Seller {
  id: string;
  name: string;
  rating: number;
  ordersFulfilled: number;
  city: string;
  verified: boolean;
}

export interface ProductListing {
  id: string;
  title: string;
  category: CategorySlug;
  categoryLabel: string;
  quantity: number;            // Total lot or units in stock
  unit: string;                // e.g., 'packs', 'bottles', 'cartons', 'units'
  mrp: number;                 // Maximum Retail Price (INR)
  askingPrice: number;         // Clearance price (INR)
  flashPrice: number | null;   // Special price during 19:00-20:00 IST
  expiryDate: string;          // YYYY-MM-DD
  shelfLifeDays: number;       // Total manufactured shelf life in days
  imageUrl: string;
  sellerId: string;
  sellerName: string;
  description: string;
  packSize: string;            // e.g., '120g pack', '500ml bottle'
  isBulkLot?: boolean;
  minOrderQty?: number;
}

export interface ExpiryEvaluation {
  daysLeft: number;
  shelfLifeDays: number;
  score: number;               // daysLeft / shelfLifeDays
  urgency: 'critical' | 'amber' | 'green' | 'expired';
  colorHex: string;
  badgeLabel: string;
  percentageText: string;
  isExpired: boolean;
}

export interface CartItem {
  listing: ProductListing;
  quantity: number;
  unitPrice: number;           // either flashPrice or askingPrice depending on window
}

export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'dispatched';

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  totalMrp: number;
  totalPaid: number;
  totalSavings: number;
  deliveryType: 'delivery' | 'pickup';
  buyerName: string;
  buyerPhone: string;
  address: string;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface ClearanceRecommendation {
  id: string;
  listingId: string;
  listingTitle: string;
  strategy: 'Flash Sale' | 'Price Drop' | 'Bundle Offer' | 'Wholesale Bulk';
  discountSuggested: number;
  reason: string;
  projectedRecovery: number;
  accepted?: boolean;
}
