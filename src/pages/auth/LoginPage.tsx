import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  Boxes,
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  Store,
  ShoppingBag,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Clock,
  Briefcase,
  Zap,
} from 'lucide-react';
import { UserRole } from '../../types/marketplace.types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, switchDemoRole, loginWithGoogle } = useMarketplace();

  // Role selection state: asks upfront whether user is logging in as Seller or Buyer
  const initialRoleParam = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState<UserRole>(
    initialRoleParam === 'seller' ? 'seller' : 'buyer'
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle regular form login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim()) {
      setErrorMessage(
        selectedRole === 'seller'
          ? 'Please enter your Seller business email or GSTIN.'
          : 'Please enter your Buyer email or mobile number.'
      );
      return;
    }

    setIsLoading(true);
    const res = await login(email, selectedRole);
    setIsLoading(false);

    if (res.success) {
      navigate(selectedRole === 'seller' ? '/seller/dashboard' : '/');
    } else {
      setErrorMessage(res.error || 'Failed to sign in.');
    }
  };

  // Handle Google Auth via Firebase
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMessage('');
    const res = await loginWithGoogle(selectedRole);
    setIsLoading(false);
    if (res.success) {
      navigate(selectedRole === 'seller' ? '/seller/dashboard' : '/');
    } else {
      setErrorMessage(res.error || 'Google Sign-In failed.');
    }
  };

  // Instant 1-click fast-track login for testing
  const handleFastTrackLogin = (role: UserRole) => {
    setSelectedRole(role);
    switchDemoRole(role);
    navigate(role === 'seller' ? '/seller/dashboard' : '/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-purple-50/20 to-slate-100 flex items-center justify-center p-4 py-10 sm:py-14">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-9">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex flex-col items-center group mb-2">
            <div className="w-12 h-12 rounded-2xl bg-[#6d28d9] flex items-center justify-center text-white shadow-md shadow-[#6d28d9]/25 mb-2 group-hover:scale-105 transition-transform">
              <Boxes className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black text-[#6d28d9] font-sans">
                Revora<span className="text-purple-400">.</span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#6d28d9] bg-purple-100 px-1.5 py-0.5 rounded border border-purple-200">
                Marketplace
              </span>
            </div>
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase mt-0.5">
              Revive value , Recover Cash
            </span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
            Sign In to Revora
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Choose your account portal to access clearance batches, order history, and recovery analytics.
          </p>
        </div>

        {/* ========================================================= */}
        {/* STEP 1: INTERACTIVE ROLE PICKER (ASKS FOR SELLER OR BUYER) */}
        {/* ========================================================= */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-[#6d28d9] text-white text-[10px] flex items-center justify-center font-bold">
                1
              </span>
              <span>Are you logging in as a Seller or Buyer?</span>
            </label>
            <span className="text-[11px] font-semibold text-slate-400">
              Select one to proceed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Option A: SELLER */}
            <button
              type="button"
              onClick={() => {
                setSelectedRole('seller');
                setErrorMessage('');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all relative cursor-pointer ${
                selectedRole === 'seller'
                  ? 'border-[#86124e] bg-rose-50/60 shadow-sm ring-2 ring-[#86124e]/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
              }`}
            >
              {selectedRole === 'seller' && (
                <div className="absolute top-3 right-3 text-[#86124e]">
                  <CheckCircle2 className="w-5 h-5 fill-[#86124e] text-white" />
                </div>
              )}
              <div className="flex items-center gap-2.5 mb-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    selectedRole === 'seller'
                      ? 'bg-[#86124e] text-white shadow-xs'
                      : 'bg-rose-100 text-[#86124e]'
                  }`}
                >
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 leading-tight">
                    I am a Seller
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#86124e]">
                    B2B Liquidation
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 font-medium leading-relaxed mb-2.5">
                Brands, distributors & pharmacies liquidating near-expiry FMCG, pharma, or bulk lots.
              </p>
              <div className="flex flex-wrap gap-1 text-[10px] font-bold text-slate-500">
                <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  Post Lots
                </span>
                <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  Inbox
                </span>
                <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  Recover Cash
                </span>
              </div>
            </button>

            {/* Option B: BUYER */}
            <button
              type="button"
              onClick={() => {
                setSelectedRole('buyer');
                setErrorMessage('');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all relative cursor-pointer ${
                selectedRole === 'buyer'
                  ? 'border-[#6d28d9] bg-purple-50/60 shadow-sm ring-2 ring-[#6d28d9]/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
              }`}
            >
              {selectedRole === 'buyer' && (
                <div className="absolute top-3 right-3 text-[#6d28d9]">
                  <CheckCircle2 className="w-5 h-5 fill-[#6d28d9] text-white" />
                </div>
              )}
              <div className="flex items-center gap-2.5 mb-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    selectedRole === 'buyer'
                      ? 'bg-[#6d28d9] text-white shadow-xs'
                      : 'bg-purple-100 text-[#6d28d9]'
                  }`}
                >
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 leading-tight">
                    I am a Buyer
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6d28d9]">
                    B2B & B2C Procurement
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 font-medium leading-relaxed mb-2.5">
                Retail store owners, wholesalers & consumers grabbing clearance items at 50%–80% off.
              </p>
              <div className="flex flex-wrap gap-1 text-[10px] font-bold text-slate-500">
                <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  Wholesale Batches
                </span>
                <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  Flash Rush
                </span>
                <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  Save 80%
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Role Confirmation Ribbon */}
        <div
          className={`mb-5 px-3.5 py-2.5 rounded-2xl border text-xs flex items-center justify-between ${
            selectedRole === 'seller'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-purple-50 border-purple-200 text-purple-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {selectedRole === 'seller' ? (
              <Store className="w-4 h-4 text-[#86124e] shrink-0" />
            ) : (
              <ShoppingBag className="w-4 h-4 text-[#6d28d9] shrink-0" />
            )}
            <span className="font-bold">
              Logging into{' '}
              <span className="underline decoration-2">
                {selectedRole === 'seller' ? 'Seller Hub (B2B)' : 'Buyer Portal (B2B / B2C)'}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedRole(selectedRole === 'seller' ? 'buyer' : 'seller')}
            className="text-[11px] font-black underline hover:opacity-80 cursor-pointer"
          >
            Switch to {selectedRole === 'seller' ? 'Buyer' : 'Seller'}
          </button>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Google One-Tap Auth */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-xs flex items-center justify-center gap-2.5 transition-all mb-4 cursor-pointer disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue as {selectedRole === 'seller' ? 'Seller' : 'Buyer'} with Google</span>
        </button>

        <div className="relative my-4 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <span className="relative bg-white px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Or Sign in with Email / Credentials
          </span>
        </div>

        {/* ========================================================= */}
        {/* STEP 2: CREDENTIALS FORM (TAILORED TO SELECTED ROLE) */}
        {/* ========================================================= */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {selectedRole === 'seller'
                ? 'Seller Registered Email or GSTIN'
                : 'Buyer Email or Mobile Number'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  selectedRole === 'seller'
                    ? 'e.g. apex.distributors@revora.com or 27AAAAA0000A1Z5'
                    : 'e.g. buyer@reliancemart.in or +91 98765 43210'
                }
                className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6d28d9]/20 focus:border-[#6d28d9] outline-none text-slate-900 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Password
              </label>
              <span className="text-[11px] text-slate-400 font-medium">
                Demo default: password123
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6d28d9]/20 focus:border-[#6d28d9] outline-none text-slate-900 transition-all placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-slate-300 text-[#6d28d9] focus:ring-[#6d28d9]"
              />
              <span>Remember this device</span>
            </label>
            <a href="#forgot" onClick={(e) => e.preventDefault()} className="font-semibold text-slate-600 hover:underline">
              Forgot password?
            </a>
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer text-white disabled:opacity-50 ${
              selectedRole === 'seller'
                ? 'bg-[#86124e] hover:bg-[#720e41] shadow-[#86124e]/20'
                : 'bg-[#6d28d9] hover:bg-[#5b21b6] shadow-[#6d28d9]/20'
            }`}
          >
            <span>
              {isLoading
                ? 'Authenticating...'
                : selectedRole === 'seller'
                ? 'Sign In to Seller Dashboard'
                : 'Sign In to Buyer Marketplace'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* ========================================================= */}
        {/* ONE-CLICK INSTANT DEMO LOGIN ACCESS */}
        {/* ========================================================= */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Instant Demo Access (No password required)
            </span>
            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              One-Click Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleFastTrackLogin('seller')}
              className="py-2.5 px-3 bg-rose-50/50 hover:bg-rose-100/70 border border-rose-200 rounded-xl text-xs font-bold text-rose-900 flex items-center justify-center gap-2 transition-colors cursor-pointer group shadow-2xs"
            >
              <Store className="w-4 h-4 text-[#86124e] group-hover:scale-110 transition-transform" />
              <span>Continue as Demo Seller</span>
            </button>

            <button
              type="button"
              onClick={() => handleFastTrackLogin('buyer')}
              className="py-2.5 px-3 bg-purple-50/50 hover:bg-purple-100/70 border border-purple-200 rounded-xl text-xs font-bold text-purple-900 flex items-center justify-center gap-2 transition-colors cursor-pointer group shadow-2xs"
            >
              <ShoppingBag className="w-4 h-4 text-[#6d28d9] group-hover:scale-110 transition-transform" />
              <span>Continue as Demo Buyer</span>
            </button>
          </div>
        </div>

        {/* Footer links */}
        <div className="mt-6 text-center text-xs text-slate-500 space-y-2">
          <p>
            Don't have an account?{' '}
            <Link
              to={`/signup?role=${selectedRole}`}
              className="font-bold text-[#6d28d9] hover:underline"
            >
              Register as {selectedRole === 'seller' ? 'Seller' : 'Buyer'}
            </Link>
          </p>
          <p className="text-[11px] text-slate-400">
            Protected by Revora Marketplace Security. All listings verified with circular expiry score checks.
          </p>
        </div>
      </div>
    </div>
  );
};
