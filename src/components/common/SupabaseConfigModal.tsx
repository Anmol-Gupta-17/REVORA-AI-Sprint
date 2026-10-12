import React, { useState, useEffect } from 'react';
import {
  getActiveSupabaseCredentials,
  saveSupabaseCredentials,
  testSupabaseConnection,
  isSupabaseConfigured,
} from '../../lib/supabase';
import {
  Database,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  Key,
  Globe,
  Terminal,
} from 'lucide-react';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ isOpen, onClose }) => {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success?: boolean;
    message?: string;
    hasTables?: boolean;
  } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSql, setShowSql] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const active = getActiveSupabaseCredentials();
      setUrl(active.url);
      setKey(active.key);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    const res = await testSupabaseConnection(url, key);
    setIsTesting(false);
    setTestResult(res);
  };

  const handleSave = () => {
    saveSupabaseCredentials(url, key);
    window.location.reload();
  };

  const handleResetToDemo = () => {
    saveSupabaseCredentials('', '');
    window.location.reload();
  };

  const handleCopySql = () => {
    const sqlCode = `-- Run this in Supabase SQL Editor:
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('seller', 'buyer')),
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity NUMERIC NOT NULL CHECK (quantity >= 0),
    unit TEXT NOT NULL,
    mrp NUMERIC NOT NULL CHECK (mrp >= 0),
    asking_price NUMERIC NOT NULL CHECK (asking_price >= 0),
    flash_price NUMERIC NULL CHECK (flash_price IS NULL OR flash_price >= 0),
    expiry_date DATE NOT NULL,
    shelf_life_days INT NOT NULL CHECK (shelf_life_days > 0),
    image_url TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_policy" ON public.profiles FOR SELECT USING (auth.uid() = id OR role = 'seller');
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "listings_select_policy" ON public.listings FOR SELECT USING (status = 'active' OR auth.uid() = seller_id);
CREATE POLICY "listings_insert_seller_only" ON public.listings FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "listings_update_seller_only" ON public.listings FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "listings_delete_seller_only" ON public.listings FOR DELETE USING (auth.uid() = seller_id);

CREATE POLICY "enquiries_insert_buyer_only" ON public.enquiries FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "enquiries_select_seller_and_buyer" ON public.enquiries FOR SELECT USING (EXISTS (SELECT 1 FROM public.listings WHERE listings.id = enquiries.listing_id AND listings.seller_id = auth.uid()) OR auth.uid() = buyer_id);

INSERT INTO storage.buckets (id, name, public) VALUES ('listing-images', 'listing-images', true) ON CONFLICT (id) DO NOTHING;
CREATE POLICY "listing_images_public_read" ON storage.objects FOR SELECT USING (bucket_id = 'listing-images');
CREATE POLICY "listing_images_auth_insert_own_folder" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'listing-images' AND auth.role() = 'authenticated');
`;
    navigator.clipboard.writeText(sqlCode);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#86124e] text-white flex items-center justify-center shadow-xs">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Supabase Backend Configuration</h3>
              <p className="text-xs text-slate-500">
                Connect your Postgres database, Authentication, and Storage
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
        <div className="p-6 space-y-5">
          {/* Status Badge */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs font-bold text-slate-800">
                Current Backend Mode:
              </span>
            </div>
            <span
              className={`text-xs font-black uppercase px-2.5 py-1 rounded-full border ${
                isSupabaseConfigured
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isSupabaseConfigured ? 'Supabase Live Connected' : 'Demo Offline Store'}
            </span>
          </div>

          {/* Diagnostic Result */}
          {testResult && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border ${
                testResult.success
                  ? testResult.hasTables
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <span className="font-bold block">
                  {testResult.success
                    ? testResult.hasTables
                      ? 'Connection Verified!'
                      : 'Connected — Migration Needed'
                    : 'Connection Failed'}
                </span>
                <p className="mt-0.5 leading-relaxed">{testResult.message}</p>
              </div>
            </div>
          )}

          {/* 3-Step Setup Guide */}
          <div className="p-3.5 bg-rose-50/60 rounded-2xl border border-rose-100 text-xs text-slate-700 space-y-1.5">
            <span className="font-bold text-[#86124e] uppercase text-[10px] tracking-wider block">
              Quick 30-Second Setup Guide
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
              <div className="bg-white p-2 rounded-xl border border-rose-100">
                <span className="font-black text-[#86124e] block">Step 1</span>
                <span>Open your project at <strong>supabase.com</strong> &gt; <strong>Project Settings &gt; API</strong></span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-rose-100">
                <span className="font-black text-[#86124e] block">Step 2</span>
                <span>Paste your <strong>Project URL</strong> and <strong>anon key</strong> into the fields below</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-rose-100">
                <span className="font-black text-[#86124e] block">Step 3</span>
                <span>Click <strong>Copy Schema SQL</strong>, paste in Supabase <strong>SQL Editor</strong>, and click Run!</span>
              </div>
            </div>
          </div>

          {/* Credentials Inputs */}
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span>Supabase Project URL</span>
                </span>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-[#86124e] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Supabase Dashboard</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#86124e]/20 focus:border-[#86124e] outline-none text-slate-900 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-slate-400" />
                <span>Supabase Anon Public API Key</span>
              </label>
              <textarea
                rows={2}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#86124e]/20 focus:border-[#86124e] outline-none text-slate-900 font-mono resize-none"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <button
              onClick={handleTest}
              disabled={isTesting || !url || !key}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleResetToDemo}
                className="px-3 py-2 text-slate-500 hover:text-slate-800 text-xs font-semibold rounded-xl"
              >
                Use Demo Mode
              </button>
              <button
                onClick={handleSave}
                disabled={!url || !key}
                className="px-4 py-2 bg-[#86124e] hover:bg-[#720e41] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                Save & Connect
              </button>
            </div>
          </div>

          {/* Quick SQL Migration Helper Accordion */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowSql(!showSql)}
                className="text-xs font-bold text-slate-700 hover:text-[#86124e] flex items-center gap-1.5 cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 text-slate-500" />
                <span>{showSql ? 'Hide SQL Migration' : 'View SQL Schema Migration'}</span>
              </button>

              <button
                onClick={handleCopySql}
                className="px-2.5 py-1 text-[11px] font-bold text-[#86124e] bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 flex items-center gap-1 transition-colors"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy Schema SQL'}</span>
              </button>
            </div>

            {showSql && (
              <div className="mt-2.5 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] max-h-48 overflow-y-auto leading-relaxed border border-slate-800">
                <p className="text-emerald-400">-- Run in Supabase Dashboard &gt; SQL Editor:</p>
                <p className="text-slate-400">CREATE TABLE profiles (id UUID PK, full_name, role, phone);</p>
                <p className="text-slate-400">CREATE TABLE listings (id UUID, seller_id, title, shelf_life_days, expiry_date, mrp, asking_price, flash_price);</p>
                <p className="text-slate-400">CREATE TABLE enquiries (id UUID, listing_id, buyer_id, message, contact_phone);</p>
                <p className="text-slate-400">ENABLE ROW LEVEL SECURITY;</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
