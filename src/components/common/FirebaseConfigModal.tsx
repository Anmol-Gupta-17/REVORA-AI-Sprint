import React, { useState, useEffect } from 'react';
import {
  getActiveFirebaseConfig,
  saveFirebaseCredentials,
  testFirebaseConnection,
  isFirebaseConfigured,
  FirebaseConfig,
} from '../../lib/firebase';
import {
  Flame,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  Key,
  Globe,
  Shield,
  Layers,
} from 'lucide-react';

interface FirebaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirebaseConfigModal: React.FC<FirebaseConfigModalProps> = ({ isOpen, onClose }) => {
  const [form, setForm] = useState<FirebaseConfig>({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  });

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success?: boolean;
    message?: string;
    hasCollections?: boolean;
  } | null>(null);
  const [copiedRules, setCopiedRules] = useState(false);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(getActiveFirebaseConfig());
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (field: keyof FirebaseConfig, val: string) => {
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    const res = await testFirebaseConnection(form);
    setIsTesting(false);
    setTestResult(res);
  };

  const handleSave = () => {
    saveFirebaseCredentials(form);
    window.location.reload();
  };

  const handleResetToDemo = () => {
    saveFirebaseCredentials({
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: '',
    });
    window.location.reload();
  };

  const firestoreRulesText = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function: checks if user is logged in
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function: checks if user is the document owner
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // User profiles: Public can read, user can edit their own profile
    match /profiles/{userId} {
      allow read: if true;
      allow create, update: if isOwner(userId);
      allow delete: if false;
    }

    // Marketplace Listings: Public can browse active stock, sellers manage their own
    match /listings/{listingId} {
      allow read: if true;
      allow create: if isAuthenticated();
      allow update, delete: if isAuthenticated() && (
        resource.data.seller_id == request.auth.uid ||
        request.resource.data.seller_id == request.auth.uid
      );
    }

    // Enquiries: Buyer can create, Buyer & Seller can read
    match /enquiries/{enquiryId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated();
      allow delete: if false;
    }
  }
}`;

  const handleCopyRules = () => {
    navigator.clipboard.writeText(firestoreRulesText);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs">
              <Flame className="w-5 h-5 fill-white text-white" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Firebase Backend Setup (Spark Free)</h3>
              <p className="text-xs text-slate-500">
                Connect your Firestore Database & Firebase Authentication
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Status Badge */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${
                  isFirebaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs font-bold text-slate-800">
                Current Backend Status:
              </span>
            </div>
            <span
              className={`text-xs font-black uppercase px-2.5 py-1 rounded-full border ${
                isFirebaseConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isFirebaseConfigured ? 'Firebase Live Connected' : 'Demo Local Mode (Spark Ready)'}
            </span>
          </div>

          {/* Diagnostic Result */}
          {testResult && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border ${
                testResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              )}
              <div className="flex-1">
                <span className="font-bold block">
                  {testResult.success ? 'Firebase Connection Verified!' : 'Connection Check Failed'}
                </span>
                <p className="mt-0.5 leading-relaxed">{testResult.message}</p>
              </div>
            </div>
          )}

          {/* Beginner-friendly 3-step setup guide */}
          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200/60 text-xs text-slate-700 space-y-1.5">
            <span className="font-bold text-amber-800 uppercase text-[10px] tracking-wider block">
              1-Minute Firebase Console Quickstart
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
              <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                <span className="font-black text-amber-700 block">Step 1</span>
                <span>Go to <strong>console.firebase.google.com</strong> &gt; Add Project &gt; Create Web App</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                <span className="font-black text-amber-700 block">Step 2</span>
                <span>Enable <strong>Authentication</strong> (Email/Password & Google) &amp; <strong>Cloud Firestore</strong></span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                <span className="font-black text-amber-700 block">Step 3</span>
                <span>Copy <strong>firebaseConfig</strong> values and paste below or into your <strong>.env</strong></span>
              </div>
            </div>
          </div>

          {/* Firebase credentials input fields */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-500" />
                <span>Firebase Web SDK Configuration</span>
              </label>
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-amber-700 font-bold hover:underline inline-flex items-center gap-1"
              >
                <span>Open Firebase Console</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">apiKey</span>
                <input
                  type="text"
                  value={form.apiKey}
                  onChange={(e) => handleChange('apiKey', e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none font-mono"
                />
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">projectId</span>
                <input
                  type="text"
                  value={form.projectId}
                  onChange={(e) => handleChange('projectId', e.target.value)}
                  placeholder="my-revora-app"
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none font-mono"
                />
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">authDomain</span>
                <input
                  type="text"
                  value={form.authDomain}
                  onChange={(e) => handleChange('authDomain', e.target.value)}
                  placeholder="my-revora-app.firebaseapp.com"
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none font-mono"
                />
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase">appId</span>
                <input
                  type="text"
                  value={form.appId}
                  onChange={(e) => handleChange('appId', e.target.value)}
                  placeholder="1:123456789:web:abcdef"
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              onClick={handleTest}
              disabled={isTesting || !form.apiKey || !form.projectId}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Testing Firestore...' : 'Test Connection'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleResetToDemo}
                className="px-3 py-2 text-slate-500 hover:text-slate-800 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Use Demo Mode
              </button>
              <button
                onClick={handleSave}
                disabled={!form.apiKey || !form.projectId}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                Save &amp; Connect Firebase
              </button>
            </div>
          </div>

          {/* Firestore Security Rules Accordion */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowRules(!showRules)}
                className="text-xs font-bold text-slate-700 hover:text-amber-600 flex items-center gap-1.5 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-amber-500" />
                <span>{showRules ? 'Hide Firestore Security Rules' : 'View Firestore Security Rules'}</span>
              </button>

              <button
                onClick={handleCopyRules}
                className="px-2.5 py-1 text-[11px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedRules ? 'Copied Rules!' : 'Copy Rules'}</span>
              </button>
            </div>

            {showRules && (
              <div className="mt-2.5 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] max-h-40 overflow-y-auto leading-relaxed border border-slate-800">
                <p className="text-amber-400">// Paste into Firebase Console &gt; Firestore Database &gt; Rules tab:</p>
                <pre className="text-slate-300 whitespace-pre-wrap">{firestoreRulesText}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
