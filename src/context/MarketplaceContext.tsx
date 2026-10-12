import React, { createContext, useContext, useState, useEffect } from 'react';
import { Listing, Profile, Enquiry, UserRole, CommerceMode } from '../types/marketplace.types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DEMO_SELLER, DEMO_BUYER, INITIAL_LISTINGS } from '../lib/mockData';
import { getFlashSaleStatus, FlashSaleState } from '../lib/flashSale';

interface MarketplaceContextType {
  currentUser: Profile | null;
  currentRole: UserRole | null;
  commerceMode: CommerceMode;
  isConfigured: boolean;
  flashSale: FlashSaleState;
  listings: Listing[];
  sellerListings: Listing[];
  sellerEnquiries: Enquiry[];
  buyerEnquiries: Enquiry[];
  isLoading: boolean;
  // Actions
  login: (email: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  signup: (fullName: string, email: string, role: UserRole, phone: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;
  setCommerceMode: (mode: CommerceMode) => void;
  toggleCommerceMode: () => void;
  toggleFlashSaleSimulation: () => void;
  createListing: (data: Omit<Listing, 'id' | 'seller_id' | 'created_at' | 'status'>) => Promise<{ success: boolean; listingId?: string; error?: string }>;
  updateListing: (id: string, data: Partial<Listing>) => Promise<{ success: boolean; error?: string }>;
  markAsSold: (id: string) => Promise<{ success: boolean; error?: string }>;
  submitEnquiry: (listingId: string, message: string, contactPhone: string) => Promise<{ success: boolean; error?: string }>;
  updateEnquiryStatus: (enquiryId: string, status: 'new' | 'contacted' | 'closed') => Promise<{ success: boolean; error?: string }>;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const LOCAL_STORAGE_LISTINGS_KEY = 'deadstock_listings_store_v4';
const LOCAL_STORAGE_ENQUIRIES_KEY = 'deadstock_enquiries_store_v4';
const LOCAL_STORAGE_SIMULATE_FLASH_KEY = 'deadstock_simulate_flash_sale';
const LOCAL_STORAGE_USER_KEY = 'deadstock_current_user_profile';
const LOCAL_STORAGE_COMMERCE_MODE_KEY = 'deadstock_commerce_mode';

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Profile | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEMO_SELLER;
      }
    }
    return DEMO_SELLER; // Default to seller demo for immediate testing
  });

  const [commerceMode, setCommerceModeState] = useState<CommerceMode>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_COMMERCE_MODE_KEY);
    return saved === 'B2C' ? 'B2C' : 'B2B';
  });

  const setCommerceMode = (mode: CommerceMode) => {
    setCommerceModeState(mode);
    localStorage.setItem(LOCAL_STORAGE_COMMERCE_MODE_KEY, mode);
  };

  const toggleCommerceMode = () => {
    setCommerceMode(commerceMode === 'B2B' ? 'B2C' : 'B2B');
  };

  const [simulateFlash, setSimulateFlash] = useState<boolean>(() => {
    return localStorage.getItem(LOCAL_STORAGE_SIMULATE_FLASH_KEY) === 'true';
  });

  const [flashSale, setFlashSale] = useState<FlashSaleState>(() => getFlashSaleStatus(simulateFlash));

  const [listings, setListings] = useState<Listing[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_LISTINGS_KEY);
    if (saved) {
      try {
        const parsed: Listing[] = JSON.parse(saved);
        // Ensure accurate image URLs are maintained from INITIAL_LISTINGS
        const imageMap = new Map(INITIAL_LISTINGS.map((l) => [l.id, l.image_url]));
        return parsed.map((item) => {
          const freshImg = imageMap.get(item.id);
          return freshImg ? { ...item, image_url: freshImg } : item;
        });
      } catch {
        return INITIAL_LISTINGS;
      }
    }
    return INITIAL_LISTINGS;
  });

  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_ENQUIRIES_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: 'enq-001',
        listing_id: 'l-001',
        listing_title: 'Nescafe Gold Blend Premium Coffee (200g Glass Jars)',
        buyer_id: DEMO_BUYER.id,
        buyer_name: DEMO_BUYER.full_name,
        message: 'Looking to purchase 20 cartons immediately. Can you provide door delivery to Bangalore warehouse?',
        contact_phone: '+91 97110 33221',
        status: 'new',
        created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      },
    ];
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync state to local storage when using local store
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_LISTINGS_KEY, JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_ENQUIRIES_KEY, JSON.stringify(enquiries));
  }, [enquiries]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    }
  }, [currentUser]);

  // Flash Sale Timer - updates every second
  useEffect(() => {
    const interval = setInterval(() => {
      setFlashSale(getFlashSaleStatus(simulateFlash));
    }, 1000);
    return () => clearInterval(interval);
  }, [simulateFlash]);

  // Fetch real Supabase data if configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    async function loadSupabaseData() {
      setIsLoading(true);
      try {
        // Fetch active listings
        const { data: dbListings, error: listingsError } = await supabase
          .from('listings')
          .select('*, profiles:seller_id(full_name)')
          .order('created_at', { ascending: false });

        if (!listingsError && dbListings && dbListings.length > 0) {
          const mapped: Listing[] = dbListings.map((l: any) => ({
            ...l,
            seller_name: l.profiles?.full_name || 'Verified Distributor',
          }));
          setListings(mapped);
        }

        // Check active Supabase Auth user
        const { data: authData } = await supabase.auth.getUser();
        if (authData.user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .single();

          if (profileData) {
            setCurrentUser(profileData);
          }
        }
      } catch (err) {
        console.warn('Supabase fetch notice: using fallback sync', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadSupabaseData();
  }, []);

  const toggleFlashSaleSimulation = () => {
    setSimulateFlash((prev) => {
      const next = !prev;
      localStorage.setItem(LOCAL_STORAGE_SIMULATE_FLASH_KEY, String(next));
      setFlashSale(getFlashSaleStatus(next));
      return next;
    });
  };

  const switchDemoRole = (role: UserRole) => {
    if (role === 'seller') {
      setCurrentUser(DEMO_SELLER);
    } else {
      setCurrentUser(DEMO_BUYER);
    }
  };

  const login = async (email: string, rolePreference?: UserRole): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: 'Password123!', // handled in custom UI
        });
        if (error) return { success: false, error: error.message };

        if (data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          if (profile) setCurrentUser(profile);
        }
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local simulated auth
    const role = rolePreference || 'seller';
    const profile: Profile = {
      id: role === 'seller' ? DEMO_SELLER.id : DEMO_BUYER.id,
      full_name: email.split('@')[0].toUpperCase() + (role === 'seller' ? ' Wholesale' : ' Trading Co.'),
      role,
      phone: '+91 98000 12345',
      created_at: new Date().toISOString(),
    };
    setCurrentUser(profile);
    return { success: true };
  };

  const signup = async (
    fullName: string,
    email: string,
    role: UserRole,
    phone: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured) {
      try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password: 'Password123!',
          options: {
            data: { full_name: fullName, role, phone },
          },
        });
        if (authError) return { success: false, error: authError.message };

        if (authData.user) {
          // Insert profile enforced by RLS
          const { error: profileError } = await supabase.from('profiles').insert({
            id: authData.user.id,
            full_name: fullName,
            role,
            phone,
          });
          if (profileError) return { success: false, error: profileError.message };

          setCurrentUser({
            id: authData.user.id,
            full_name: fullName,
            role,
            phone,
            created_at: new Date().toISOString(),
          });
        }
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local simulated signup
    const newProfile: Profile = {
      id: `usr-${Date.now()}`,
      full_name: fullName,
      role,
      phone,
      created_at: new Date().toISOString(),
    };
    setCurrentUser(newProfile);
    return { success: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
  };

  const createListing = async (
    data: Omit<Listing, 'id' | 'seller_id' | 'created_at' | 'status'>
  ): Promise<{ success: boolean; listingId?: string; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'You must be logged in to create a listing.' };
    }
    if (currentUser.role !== 'seller') {
      return { success: false, error: 'Only registered sellers can create listings.' };
    }

    const newId = `l-${Date.now()}`;
    const newListing: Listing = {
      ...data,
      id: newId,
      seller_id: currentUser.id,
      seller_name: currentUser.full_name,
      status: 'active',
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      try {
        const { data: inserted, error } = await supabase
          .from('listings')
          .insert({
            seller_id: currentUser.id,
            title: data.title,
            description: data.description,
            category: data.category,
            quantity: data.quantity,
            unit: data.unit,
            mrp: data.mrp,
            asking_price: data.asking_price,
            flash_price: data.flash_price,
            expiry_date: data.expiry_date,
            shelf_life_days: data.shelf_life_days,
            image_url: data.image_url,
            status: 'active',
          })
          .select()
          .single();

        if (error) return { success: false, error: error.message };
        if (inserted) {
          setListings((prev) => [{ ...inserted, seller_name: currentUser.full_name }, ...prev]);
          return { success: true, listingId: inserted.id };
        }
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local store
    setListings((prev) => [newListing, ...prev]);
    return { success: true, listingId: newId };
  };

  const updateListing = async (
    id: string,
    data: Partial<Listing>
  ): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase
          .from('listings')
          .update(data)
          .eq('id', id);
        if (error) return { success: false, error: error.message };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    setListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...data } : item))
    );
    return { success: true };
  };

  const markAsSold = async (id: string): Promise<{ success: boolean; error?: string }> => {
    return updateListing(id, { status: 'sold' });
  };

  const submitEnquiry = async (
    listingId: string,
    message: string,
    contactPhone: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'Please sign in or select a buyer profile to enquire.' };
    }

    const targetListing = listings.find((l) => l.id === listingId);
    const newEnquiry: Enquiry = {
      id: `enq-${Date.now()}`,
      listing_id: listingId,
      listing_title: targetListing?.title || 'Listing',
      buyer_id: currentUser.id,
      buyer_name: currentUser.full_name,
      message,
      contact_phone: contactPhone,
      status: 'new',
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('enquiries').insert({
          listing_id: listingId,
          buyer_id: currentUser.id,
          message,
          contact_phone: contactPhone,
          status: 'new',
        });
        if (error) return { success: false, error: error.message };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    setEnquiries((prev) => [newEnquiry, ...prev]);
    return { success: true };
  };

  const updateEnquiryStatus = async (
    enquiryId: string,
    status: 'new' | 'contacted' | 'closed'
  ): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase
          .from('enquiries')
          .update({ status })
          .eq('id', enquiryId);
        if (error) return { success: false, error: error.message };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    setEnquiries((prev) =>
      prev.map((e) => (e.id === enquiryId ? { ...e, status } : e))
    );
    return { success: true };
  };

  // Filter listings for current seller dashboard
  const sellerListings = listings.filter((l) => currentUser && l.seller_id === currentUser.id);

  // Inquiries for the seller's listings
  const sellerListingIds = new Set(sellerListings.map((l) => l.id));
  const sellerEnquiries = enquiries.filter((e) => sellerListingIds.has(e.listing_id));

  // Inquiries submitted by this buyer
  const buyerEnquiries = enquiries.filter((e) => currentUser && e.buyer_id === currentUser.id);

  return (
    <MarketplaceContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || null,
        commerceMode,
        setCommerceMode,
        toggleCommerceMode,
        isConfigured: isSupabaseConfigured,
        flashSale,
        listings,
        sellerListings,
        sellerEnquiries,
        buyerEnquiries,
        isLoading,
        login,
        signup,
        logout,
        switchDemoRole,
        toggleFlashSaleSimulation,
        createListing,
        updateListing,
        markAsSold,
        submitEnquiry,
        updateEnquiryStatus,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
