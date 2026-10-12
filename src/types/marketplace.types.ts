export type UserRole = 'seller' | 'buyer';

export type CommerceMode = 'B2B' | 'B2C';

export type ListingCategory = 'FMCG' | 'Pharma' | 'Electronics' | 'Cosmetics & Personal Care' | 'Food & Beverage';

export type ListingStatus = 'active' | 'sold' | 'expired';

export type EnquiryStatus = 'new' | 'contacted' | 'closed';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  seller_name?: string;
  title: string;
  description: string;
  category: ListingCategory | string;
  quantity: number;
  unit: string;
  mrp: number;
  asking_price: number;
  flash_price: number | null;
  expiry_date: string; // YYYY-MM-DD
  shelf_life_days: number;
  image_url: string | null;
  status: ListingStatus;
  created_at: string;
}

export interface Enquiry {
  id: string;
  listing_id: string;
  listing_title?: string;
  buyer_id: string;
  buyer_name?: string;
  message: string;
  contact_phone: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface ExpiryCalculation {
  daysLeft: number;
  shelfLifeDays: number;
  score: number; // daysLeft / shelfLifeDays
  urgency: 'critical' | 'amber' | 'green';
  colorHex: string;
  badgeLabel: string;
  percentageText: string;
}
