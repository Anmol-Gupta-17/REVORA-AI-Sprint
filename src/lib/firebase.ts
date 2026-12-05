import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, Firestore, collection, getDocs, limit, query } from 'firebase/firestore';

// Environment variable keys for Firebase configuration
const STORAGE_PREFIX = 'REVORA_FIREBASE_';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

/**
 * Retrieves Firebase configuration from environment variables (Vite)
 * or local storage overrides entered by the user.
 */
export function getActiveFirebaseConfig(): FirebaseConfig {
  const envConfig: FirebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  };

  if (typeof window === 'undefined') return envConfig;

  return {
    apiKey: (localStorage.getItem(`${STORAGE_PREFIX}API_KEY`) || envConfig.apiKey).trim(),
    authDomain: (localStorage.getItem(`${STORAGE_PREFIX}AUTH_DOMAIN`) || envConfig.authDomain).trim(),
    projectId: (localStorage.getItem(`${STORAGE_PREFIX}PROJECT_ID`) || envConfig.projectId).trim(),
    storageBucket: (localStorage.getItem(`${STORAGE_PREFIX}STORAGE_BUCKET`) || envConfig.storageBucket).trim(),
    messagingSenderId: (localStorage.getItem(`${STORAGE_PREFIX}MESSAGING_SENDER_ID`) || envConfig.messagingSenderId).trim(),
    appId: (localStorage.getItem(`${STORAGE_PREFIX}APP_ID`) || envConfig.appId).trim(),
  };
}

/**
 * Validates if the configuration has valid Firebase project values
 */
export function isValidFirebaseConfig(config: FirebaseConfig): boolean {
  return Boolean(
    config.apiKey &&
    config.projectId &&
    !config.apiKey.includes('YOUR_') &&
    !config.projectId.includes('your-project-id') &&
    config.apiKey.length > 10
  );
}

const activeConfig = getActiveFirebaseConfig();
export const isFirebaseConfigured = isValidFirebaseConfig(activeConfig);

// Initialize Firebase App singleton or a dummy mock placeholder
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

const placeholderConfig: FirebaseConfig = {
  apiKey: 'AIzaSyDemoPlaceholderForRevoraAppOnly',
  authDomain: 'revora-demo-project.firebaseapp.com',
  projectId: 'revora-demo-project',
  storageBucket: 'revora-demo-project.appspot.com',
  messagingSenderId: '1234567890',
  appId: '1:1234567890:web:abcdef123456',
};

try {
  const configToUse = isFirebaseConfigured ? activeConfig : placeholderConfig;
  if (!getApps().length) {
    app = initializeApp(configToUse);
  } else {
    app = getApp();
  }
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn('Firebase initialization note (using local demo mode):', err);
  if (!getApps().length) {
    app = initializeApp(placeholderConfig);
  } else {
    app = getApp();
  }
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
export const googleAuthProvider = new GoogleAuthProvider();

/**
 * Saves user-entered Firebase credentials in localStorage and reloads to take effect
 */
export function saveFirebaseCredentials(config: Partial<FirebaseConfig>): void {
  if (typeof window === 'undefined') return;

  const fields: (keyof FirebaseConfig)[] = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ];

  fields.forEach((field) => {
    const val = config[field];
    const key = `${STORAGE_PREFIX}${field.replace(/([A-Z])/g, '_$1').toUpperCase()}`;
    if (val && val.trim()) {
      localStorage.setItem(key, val.trim());
    } else {
      localStorage.removeItem(key);
    }
  });
}

/**
 * Tests live connection to Firebase Auth and Firestore database
 */
export async function testFirebaseConnection(customConfig?: Partial<FirebaseConfig>): Promise<{
  success: boolean;
  message: string;
  hasCollections: boolean;
}> {
  const config = { ...getActiveFirebaseConfig(), ...customConfig };

  if (!isValidFirebaseConfig(config)) {
    return {
      success: false,
      message: 'Firebase API Key or Project ID is missing or invalid. Please check your config values.',
      hasCollections: false,
    };
  }

  try {
    // Attempt to query the listings collection with limit 1
    const listingsRef = collection(db, 'listings');
    const q = query(listingsRef, limit(1));
    const snapshot = await getDocs(q);

    return {
      success: true,
      message: `Successfully connected to Firebase Firestore (${config.projectId})! Database is online and ready.`,
      hasCollections: !snapshot.empty,
    };
  } catch (err: any) {
    if (err.code === 'permission-denied') {
      return {
        success: true,
        message: 'Successfully reached Firestore! Note: Permission denied by Security Rules. Deploy the provided firestore.rules to enable reads/writes.',
        hasCollections: false,
      };
    }
    return {
      success: false,
      message: `Firebase error: ${err.message || 'Could not reach Firebase'}`,
      hasCollections: false,
    };
  }
}

/**
 * Uploads an image file or converts to base64 Data URL
 * Keeps image upload 100% Spark Free Plan compliant (no paid storage required)
 */
export async function uploadListingImage(
  file: File,
  _userId: string
): Promise<{ url: string | null; error: Error | null }> {
  return new Promise((resolve) => {
    // Check file size (max 2MB for fast client performance)
    if (file.size > 2.5 * 1024 * 1024) {
      resolve({ url: null, error: new Error('Image size should be under 2.5MB for fast loading.') });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({ url: reader.result as string, error: null });
    };
    reader.onerror = () => {
      resolve({ url: null, error: new Error('Failed to read image file.') });
    };
    reader.readAsDataURL(file);
  });
}
