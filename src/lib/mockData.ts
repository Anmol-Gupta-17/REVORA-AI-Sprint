import { Listing, Profile } from '../types/marketplace.types';
import { MOCK_LISTINGS } from '../data/mockListings';

// Helper to generate dynamic dates relative to today
function getRelativeDateStr(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
}

export const DEMO_SELLER: Profile = {
  id: '00000000-0000-0000-0000-000000000001',
  full_name: 'Apex FMCG Distributors Pvt Ltd',
  role: 'seller',
  phone: '+91 98201 44552',
  created_at: new Date().toISOString(),
};

export const DEMO_BUYER: Profile = {
  id: '00000000-0000-0000-0000-000000000002',
  full_name: 'SuperMart Clearance Retailers',
  role: 'buyer',
  phone: '+91 97110 33221',
  created_at: new Date().toISOString(),
};

function mapCategoryToMarketplace(cat: string): string {
  switch (cat) {
    case 'snacks':
    case 'beverages':
      return 'Food & Beverage';
    case 'grocery':
    case 'household':
      return 'FMCG';
    case 'pharma':
      return 'Pharma';
    case 'personal-care':
      return 'Cosmetics & Personal Care';
    case 'electronics':
      return 'Electronics';
    default:
      return 'FMCG';
  }
}

// Convert all 40 full products with accurate images & Indian quick-commerce details
export const INITIAL_LISTINGS: Listing[] = MOCK_LISTINGS.map((item, index) => {
  return {
    id: item.id,
    seller_id: DEMO_SELLER.id,
    seller_name: item.sellerName || DEMO_SELLER.full_name,
    title: item.title,
    description: item.description,
    category: mapCategoryToMarketplace(item.category),
    quantity: item.quantity,
    unit: `${item.packSize} (${item.unit})`,
    mrp: item.mrp,
    asking_price: item.askingPrice,
    flash_price: item.flashPrice,
    expiry_date: item.expiryDate,
    shelf_life_days: item.shelfLifeDays,
    image_url: item.imageUrl,
    status: 'active',
    created_at: new Date(Date.now() - 3600000 * (index + 2)).toISOString(),
  };
});
