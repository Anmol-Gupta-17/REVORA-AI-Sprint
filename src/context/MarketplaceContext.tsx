import React, { createContext, useContext, useState, useEffect } from 'react';
import { Listing, Profile, Enquiry, UserRole, CommerceMode } from '../types/marketplace.types';
import { auth, db, googleAuthProvider, isFirebaseConfigured } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithPopup,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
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
  signup: (fullName: string, email: string, role: UserRole, phone: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (role?: UserRole) => Promise<{ success: boolean; error?: string }>;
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

  // Sync state to local storage for instant offline / fallback continuity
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

  // =========================================================================
  // FIREBASE REAL-TIME LISTENERS (AUTH & FIRESTORE onSnapshot)
  // =========================================================================
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    setIsLoading(true);

    // 1. Firebase Auth listener: Automatically syncs active logged-in user
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profileDoc = await getDoc(doc(db, 'profiles', firebaseUser.uid));
          if (profileDoc.exists()) {
            const data = profileDoc.data();
            setCurrentUser({
              id: firebaseUser.uid,
              full_name: data.full_name || firebaseUser.displayName || 'Revora Member',
              role: (data.role as UserRole) || 'buyer',
              phone: data.phone || '+91 98765 43210',
              created_at: data.created_at || new Date().toISOString(),
            });
          }
        } catch (err) {
          console.warn('Firestore profile lookup error:', err);
        }
      }
    });

    // 2. Real-time Firestore snapshot for listings: Live synchronization!
    const listingsQuery = query(collection(db, 'listings'), orderBy('created_at', 'desc'));
    const unsubscribeListings = onSnapshot(
      listingsQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteListings: Listing[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<Listing, 'id'>),
          }));
          setListings(remoteListings);
        }
        setIsLoading(false);
      },
      (err) => {
        console.warn('Firestore listings onSnapshot notice (using local dataset):', err.message);
        setIsLoading(false);
      }
    );

    // 3. Real-time Firestore snapshot for enquiries
    const enquiriesQuery = query(collection(db, 'enquiries'), orderBy('created_at', 'desc'));
    const unsubscribeEnquiries = onSnapshot(
      enquiriesQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteEnquiries: Enquiry[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<Enquiry, 'id'>),
          }));
          setEnquiries(remoteEnquiries);
        }
      },
      (err) => {
        console.warn('Firestore enquiries onSnapshot notice:', err.message);
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeListings();
      unsubscribeEnquiries();
    };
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

  // =========================================================================
  // FIREBASE AUTH: LOGIN
  // =========================================================================
  const login = async (
    email: string,
    rolePreference?: UserRole
  ): Promise<{ success: boolean; error?: string }> => {
    if (isFirebaseConfigured) {
      try {
        const userCred = await signInWithEmailAndPassword(auth, email, 'Password123!');
        const user = userCred.user;

        // Fetch user profile from Firestore
        const profileDoc = await getDoc(doc(db, 'profiles', user.uid));
        if (profileDoc.exists()) {
          const profileData = profileDoc.data();
          setCurrentUser({
            id: user.uid,
            full_name: profileData.full_name || email.split('@')[0],
            role: (profileData.role as UserRole) || rolePreference || 'buyer',
            phone: profileData.phone || '+91 98000 12345',
            created_at: profileData.created_at || new Date().toISOString(),
          });
        } else {
          // If profile doc doesn't exist yet, create it
          const newProfile: Profile = {
            id: user.uid,
            full_name: email.split('@')[0],
            role: rolePreference || 'buyer',
            phone: '+91 98000 12345',
            created_at: new Date().toISOString(),
          };
          await setDoc(doc(db, 'profiles', user.uid), newProfile);
          setCurrentUser(newProfile);
        }
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message || 'Firebase sign-in failed.' };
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

  // =========================================================================
  // FIREBASE AUTH: SIGNUP
  // =========================================================================
  const signup = async (
    fullName: string,
    email: string,
    role: UserRole,
    phone: string,
    password = 'Password123!'
  ): Promise<{ success: boolean; error?: string }> => {
    if (isFirebaseConfigured) {
      try {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCred.user;

        const newProfile: Profile = {
          id: user.uid,
          full_name: fullName,
          role,
          phone,
          created_at: new Date().toISOString(),
        };

        // Save profile to Firestore collection 'profiles'
        await setDoc(doc(db, 'profiles', user.uid), newProfile);
        setCurrentUser(newProfile);
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message || 'Firebase sign-up failed.' };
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

  // =========================================================================
  // FIREBASE AUTH: GOOGLE SIGN-IN
  // =========================================================================
  const loginWithGoogle = async (role: UserRole = 'buyer'): Promise<{ success: boolean; error?: string }> => {
    if (isFirebaseConfigured) {
      try {
        const result = await signInWithPopup(auth, googleAuthProvider);
        const user = result.user;

        const profileRef = doc(db, 'profiles', user.uid);
        const profileSnap = await getDoc(profileRef);

        let profileData: Profile;
        if (profileSnap.exists()) {
          profileData = profileSnap.data() as Profile;
        } else {
          profileData = {
            id: user.uid,
            full_name: user.displayName || 'Google Merchant Partner',
            role,
            phone: '+91 99887 76655',
            created_at: new Date().toISOString(),
          };
          await setDoc(profileRef, profileData);
        }

        setCurrentUser(profileData);
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message || 'Google Sign-In failed.' };
      }
    }

    // Local simulated Google sign-in
    const newProfile: Profile = {
      id: `usr-google-${Date.now()}`,
      full_name: 'Google Merchant Partner',
      role,
      phone: '+91 99887 76655',
      created_at: new Date().toISOString(),
    };
    setCurrentUser(newProfile);
    return { success: true };
  };

  // =========================================================================
  // FIREBASE AUTH: LOGOUT
  // =========================================================================
  const logout = async () => {
    if (isFirebaseConfigured) {
      try {
        await firebaseSignOut(auth);
      } catch (err) {
        console.warn('Firebase signout note:', err);
      }
    }
    setCurrentUser(null);
  };

  // =========================================================================
  // FIRESTORE: CREATE LISTING
  // =========================================================================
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
    const newListingPayload = {
      ...data,
      seller_id: currentUser.id,
      seller_name: currentUser.full_name,
      status: 'active' as const,
      created_at: new Date().toISOString(),
    };

    if (isFirebaseConfigured) {
      try {
        // Add to Firestore collection 'listings'
        const docRef = await addDoc(collection(db, 'listings'), newListingPayload);
        const createdListing: Listing = {
          ...newListingPayload,
          id: docRef.id,
        };
        setListings((prev) => [createdListing, ...prev]);
        return { success: true, listingId: docRef.id };
      } catch (err: any) {
        return { success: false, error: err.message || 'Failed to save listing to Firestore.' };
      }
    }

    // Local store fallback
    const localListing: Listing = {
      ...newListingPayload,
      id: newId,
    };
    setListings((prev) => [localListing, ...prev]);
    return { success: true, listingId: newId };
  };

  // =========================================================================
  // FIRESTORE: UPDATE LISTING
  // =========================================================================
  const updateListing = async (
    id: string,
    data: Partial<Listing>
  ): Promise<{ success: boolean; error?: string }> => {
    if (isFirebaseConfigured) {
      try {
        // Update document in Firestore
        const listingDocRef = doc(db, 'listings', id);
        await updateDoc(listingDocRef, { ...data, updated_at: new Date().toISOString() });
      } catch (err: any) {
        console.warn('Firestore update error (syncing locally):', err);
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

  // =========================================================================
  // FIRESTORE: SUBMIT ENQUIRY
  // =========================================================================
  const submitEnquiry = async (
    listingId: string,
    message: string,
    contactPhone: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'Please sign in or select a buyer profile to enquire.' };
    }

    const targetListing = listings.find((l) => l.id === listingId);
    const enquiryPayload = {
      listing_id: listingId,
      listing_title: targetListing?.title || 'Clearance Batch',
      buyer_id: currentUser.id,
      buyer_name: currentUser.full_name,
      seller_id: targetListing?.seller_id || '',
      message,
      contact_phone: contactPhone,
      status: 'new' as const,
      created_at: new Date().toISOString(),
    };

    if (isFirebaseConfigured) {
      try {
        // Add to Firestore collection 'enquiries'
        const docRef = await addDoc(collection(db, 'enquiries'), enquiryPayload);
        const newEnquiry: Enquiry = {
          ...enquiryPayload,
          id: docRef.id,
        };
        setEnquiries((prev) => [newEnquiry, ...prev]);
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message || 'Failed to submit enquiry to Firestore.' };
      }
    }

    const newEnquiry: Enquiry = {
      ...enquiryPayload,
      id: `enq-${Date.now()}`,
    };
    setEnquiries((prev) => [newEnquiry, ...prev]);
    return { success: true };
  };

  // =========================================================================
  // FIRESTORE: UPDATE ENQUIRY STATUS
  // =========================================================================
  const updateEnquiryStatus = async (
    enquiryId: string,
    status: 'new' | 'contacted' | 'closed'
  ): Promise<{ success: boolean; error?: string }> => {
    if (isFirebaseConfigured) {
      try {
        const enquiryDocRef = doc(db, 'enquiries', enquiryId);
        await updateDoc(enquiryDocRef, { status });
      } catch (err: any) {
        console.warn('Firestore enquiry status update note:', err);
      }
    }

    setEnquiries((prev) =>
      prev.map((e) => (e.id === enquiryId ? { ...e, status } : e))
    );
    return { success: true };
  };

  // Filter listings for current seller dashboard
  const sellerListings = listings.filter((l) => currentUser && l.seller_id === currentUser.id);

  // Enquiries for the seller's listings
  const sellerListingIds = new Set(sellerListings.map((l) => l.id));
  const sellerEnquiries = enquiries.filter((e) => sellerListingIds.has(e.listing_id));

  // Enquiries submitted by this buyer
  const buyerEnquiries = enquiries.filter((e) => currentUser && e.buyer_id === currentUser.id);

  return (
    <MarketplaceContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || null,
        commerceMode,
        setCommerceMode,
        toggleCommerceMode,
        isConfigured: isFirebaseConfigured,
        flashSale,
        listings,
        sellerListings,
        sellerEnquiries,
        buyerEnquiries,
        isLoading,
        login,
        signup,
        loginWithGoogle,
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
