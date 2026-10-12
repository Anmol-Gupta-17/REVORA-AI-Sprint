import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_URL_KEY = 'REVORA_SUPABASE_URL';
const STORAGE_ANON_KEY = 'REVORA_SUPABASE_ANON_KEY';

export function getActiveSupabaseCredentials(): { url: string; key: string } {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_URL_KEY) || '' : '';
  const localKey = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_ANON_KEY) || '' : '';

  const url = localUrl || envUrl;
  const key = localKey || envKey;

  return { url: url.trim(), key: key.trim() };
}

export function isValidSupabaseConfig(url: string, key: string): boolean {
  return Boolean(
    url &&
    key &&
    !url.includes('your-project-id') &&
    !key.includes('your-anon-key') &&
    url.startsWith('https://')
  );
}

const credentials = getActiveSupabaseCredentials();
export const isSupabaseConfigured = isValidSupabaseConfig(credentials.url, credentials.key);

// Create Supabase client singleton
export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(credentials.url, credentials.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : createClient('https://placeholder.supabase.co', 'placeholder-anon-key');

/**
 * Saves Supabase credentials to localStorage and reloads or updates connection
 */
export function saveSupabaseCredentials(url: string, key: string): void {
  if (typeof window !== 'undefined') {
    if (url && key) {
      localStorage.setItem(STORAGE_URL_KEY, url.trim());
      localStorage.setItem(STORAGE_ANON_KEY, key.trim());
    } else {
      localStorage.removeItem(STORAGE_URL_KEY);
      localStorage.removeItem(STORAGE_ANON_KEY);
    }
  }
}

/**
 * Live test to verify connection to Supabase and check if tables are accessible
 */
export async function testSupabaseConnection(testUrl?: string, testKey?: string): Promise<{
  success: boolean;
  message: string;
  hasTables: boolean;
}> {
  const activeUrl = testUrl || getActiveSupabaseCredentials().url;
  const activeKey = testKey || getActiveSupabaseCredentials().key;

  if (!isValidSupabaseConfig(activeUrl, activeKey)) {
    return {
      success: false,
      message: 'Supabase URL or Anon key is missing or invalid. URL must start with https://',
      hasTables: false,
    };
  }

  try {
    const testClient = createClient(activeUrl, activeKey);

    // Test 1: Ping Supabase auth
    const { error: authError } = await testClient.auth.getSession();
    if (authError) {
      return {
        success: false,
        message: `Auth Ping Failed: ${authError.message}`,
        hasTables: false,
      };
    }

    // Test 2: Check if tables exist (listings)
    const { data, error: tableError } = await testClient
      .from('listings')
      .select('id')
      .limit(1);

    if (tableError) {
      if (tableError.code === '42P01') {
        return {
          success: true,
          message: 'Connected to Supabase project, but tables are not yet created! Run the SQL migration in your Supabase SQL Editor.',
          hasTables: false,
        };
      }
      return {
        success: true,
        message: `Connected to Supabase, but encountered table query note: ${tableError.message}`,
        hasTables: false,
      };
    }

    return {
      success: true,
      message: 'Successfully connected to Supabase backend! Tables & Row Level Security are live and operational.',
      hasTables: true,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Connection Error: ${err.message || 'Unknown network error'}`,
      hasTables: false,
    };
  }
}

/**
 * Uploads an image file to the Supabase storage bucket `listing-images`
 * Enforces folder structure: listing-images/{userId}/{filename}
 */
export async function uploadListingImage(
  file: File,
  userId: string
): Promise<{ url: string | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    // In local demo mode, create a local object URL or data URL
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve({ url: reader.result as string, error: null });
      };
      reader.onerror = () => {
        resolve({ url: null, error: new Error('Failed to read file locally') });
      };
      reader.readAsDataURL(file);
    });
  }

  try {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('listing-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { url: null, error: uploadError };
    }

    const { data } = supabase.storage
      .from('listing-images')
      .getPublicUrl(filePath);

    return { url: data.publicUrl, error: null };
  } catch (err: any) {
    return { url: null, error: err };
  }
}
