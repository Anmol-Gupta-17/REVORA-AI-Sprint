-- ==============================================================================
-- DEADSTOCK RECOVERY - INITIAL DATABASE MIGRATION
-- Database: Supabase PostgreSQL
-- Description: Core tables, indexes, storage bucket, and strict Row Level Security (RLS)
-- ==============================================================================

-- 1. EXTENSIONS
-- Ensure UUID generation functions are available.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. TABLES DEFINITIONS
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- PROFILES TABLE
-- Linked directly to Supabase auth.users. Stores full name, contact phone,
-- and the assigned role ('seller' or 'buyer').
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('seller', 'buyer')),
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Comment on table & columns for documentation
COMMENT ON TABLE public.profiles IS 'User profile information mapped 1:1 with auth.users';
COMMENT ON COLUMN public.profiles.role IS 'User role: either seller or buyer. Enforced with CHECK constraint.';

-- ------------------------------------------------------------------------------
-- LISTINGS TABLE
-- Near-expiry inventory items posted by sellers across FMCG, Pharma, Electronics.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity NUMERIC NOT NULL CHECK (quantity >= 0),
    unit TEXT NOT NULL, -- e.g., 'boxes', 'cartons', 'units', 'kg', 'pallets'
    mrp NUMERIC NOT NULL CHECK (mrp >= 0),
    asking_price NUMERIC NOT NULL CHECK (asking_price >= 0),
    flash_price NUMERIC NULL CHECK (flash_price IS NULL OR flash_price >= 0),
    expiry_date DATE NOT NULL,
    shelf_life_days INT NOT NULL CHECK (shelf_life_days > 0),
    image_url TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

COMMENT ON TABLE public.listings IS 'Product listings created by verified sellers.';
COMMENT ON COLUMN public.listings.flash_price IS 'Discounted price active exclusively during 19:00-20:00 Asia/Kolkata.';
COMMENT ON COLUMN public.listings.shelf_life_days IS 'Total shelf life in days used to dynamically compute expiry urgency score.';

-- ------------------------------------------------------------------------------
-- ENQUIRIES TABLE
-- Direct inquiries initiated by buyers for a specific listing.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

COMMENT ON TABLE public.enquiries IS 'Buyer purchase enquiries sent to sellers for stock batches.';

-- ==============================================================================
-- 3. PERFORMANCE INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON public.listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON public.listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_category ON public.listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_expiry_date ON public.listings(expiry_date);
CREATE INDEX IF NOT EXISTS idx_listings_created_at ON public.listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_listing_id ON public.enquiries(listing_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_buyer_id ON public.enquiries(buyer_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all public tables explicitly
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- PROFILES POLICIES
-- 1. Users can select/view their own profile.
-- 2. Public / all authenticated users can view seller display names.
-- 3. Users can only insert their own row matching auth.uid().
-- 4. Users can only update their own row matching auth.uid().
-- ------------------------------------------------------------------------------

-- SELECT: User can read their own profile, OR anyone can read public seller profiles
CREATE POLICY "profiles_select_policy"
ON public.profiles
FOR SELECT
USING (
    auth.uid() = id
    OR
    role = 'seller'
);

-- INSERT: User can only create their own profile row matching their authenticated uid
CREATE POLICY "profiles_insert_own"
ON public.profiles
FOR INSERT
WITH CHECK (
    auth.uid() = id
);

-- UPDATE: User can only update their own profile row
CREATE POLICY "profiles_update_own"
ON public.profiles
FOR UPDATE
USING (
    auth.uid() = id
)
WITH CHECK (
    auth.uid() = id
);

-- ------------------------------------------------------------------------------
-- LISTINGS POLICIES
-- 1. Anyone (including anonymous buyers/visitors) can SELECT where status = 'active'.
-- 2. The owning seller can also view their own sold/expired listings.
-- 3. Only authenticated sellers can INSERT new listings under their own seller_id.
-- 4. Only the owning seller can UPDATE their own listings.
-- 5. Only the owning seller can DELETE their own listings.
-- ------------------------------------------------------------------------------

-- SELECT: Public can browse active listings; sellers can view all their own listings
CREATE POLICY "listings_select_policy"
ON public.listings
FOR SELECT
USING (
    status = 'active'
    OR
    auth.uid() = seller_id
);

-- INSERT: Only verified sellers can insert listings where seller_id = auth.uid()
CREATE POLICY "listings_insert_seller_only"
ON public.listings
FOR INSERT
WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'seller'
    )
);

-- UPDATE: Only the listing's owning seller can update their listing
CREATE POLICY "listings_update_seller_only"
ON public.listings
FOR UPDATE
USING (
    auth.uid() = seller_id
)
WITH CHECK (
    auth.uid() = seller_id
);

-- DELETE: Only the listing's owning seller can delete their listing
CREATE POLICY "listings_delete_seller_only"
ON public.listings
FOR DELETE
USING (
    auth.uid() = seller_id
);

-- ------------------------------------------------------------------------------
-- ENQUIRIES POLICIES
-- 1. Only authenticated buyers can INSERT an enquiry for themselves.
-- 2. Only the listing's seller can SELECT enquiries for their listings
--    (Buyers can also inspect enquiries they submitted).
-- 3. The listing seller can update enquiry status (e.g. mark contacted/closed).
-- ------------------------------------------------------------------------------

-- INSERT: Only buyers can create enquiries linked to their own account
CREATE POLICY "enquiries_insert_buyer_only"
ON public.enquiries
FOR INSERT
WITH CHECK (
    auth.uid() = buyer_id
    AND EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role = 'buyer'
    )
);

-- SELECT: Only the listing seller can view enquiries for their listings
-- (also permits the buyer who submitted it to view their own submission)
CREATE POLICY "enquiries_select_seller_and_buyer"
ON public.enquiries
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = enquiries.listing_id
          AND listings.seller_id = auth.uid()
    )
    OR
    auth.uid() = buyer_id
);

-- UPDATE: Only the listing seller can update enquiry status (e.g. mark contacted)
CREATE POLICY "enquiries_update_seller_only"
ON public.enquiries
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = enquiries.listing_id
          AND listings.seller_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.listings
        WHERE listings.id = enquiries.listing_id
          AND listings.seller_id = auth.uid()
    )
);

-- ==============================================================================
-- 5. STORAGE BUCKET & STORAGE RLS POLICIES
-- Bucket: listing-images
-- Public can read images; authenticated users can write to their own folder.
-- ==============================================================================

-- Create bucket if it does not exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy 1: Public read access to listing images
CREATE POLICY "listing_images_public_read"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'listing-images'
);

-- Storage Policy 2: Authenticated users can upload to their own user-id folder
-- (path pattern: listing-images/{user_id}/{filename})
CREATE POLICY "listing_images_auth_insert_own_folder"
ON storage.objects
FOR INSERT
WITH CHECK (
    bucket_id = 'listing-images'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Storage Policy 3: Authenticated users can update files in their own folder
CREATE POLICY "listing_images_auth_update_own_folder"
ON storage.objects
FOR UPDATE
USING (
    bucket_id = 'listing-images'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'listing-images'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Storage Policy 4: Authenticated users can delete files from their own folder
CREATE POLICY "listing_images_auth_delete_own_folder"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'listing-images'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
);
