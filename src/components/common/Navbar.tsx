import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { FirebaseConfigModal } from './FirebaseConfigModal';
import {
  Boxes,
  PlusCircle,
  LayoutDashboard,
  MessageSquare,
  LogOut,
  User,
  ShieldCheck,
  ChevronDown,
  Flame,
  Store,
  ShoppingBag,
  Building2,
  Zap,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentUser, currentRole, logout, commerceMode, setCommerceMode, isConfigured } = useMarketplace();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand: BrandSurge Electric Purple Theme */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-2xl bg-[#6d28d9] flex items-center justify-center text-white shadow-md shadow-[#6d28d9]/25 group-hover:scale-105 transition-transform">
                <Boxes className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black tracking-tight text-[#6d28d9] font-sans">
                    Revora<span className="text-purple-400">.</span>
                  </span>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border transition-colors ${
                    commerceMode === 'B2B'
                      ? 'text-[#6d28d9] bg-purple-100 border-purple-200'
                      : 'text-[#86124e] bg-rose-100 border-rose-200'
                  }`}>
                    {commerceMode}
                  </span>
                </div>
                <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase -mt-0.5">
                  Revive value , Recover Cash
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1.5 ml-2">
              <Link
                to="/"
                className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-[#6d28d9] hover:bg-purple-50 rounded-xl transition-colors"
              >
                All Lots
              </Link>
              <Link
                to="/buyer/trends"
                className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-[#6d28d9] hover:bg-purple-50 rounded-xl transition-colors flex items-center gap-1"
              >
                <span>Price Trends</span>
                <span className="px-1 py-0.2 text-[9px] bg-emerald-100 text-emerald-800 rounded font-black">NEW</span>
              </Link>
              <Link
                to="/styleguide"
                className="px-3 py-1.5 text-xs font-bold text-[#6d28d9] bg-purple-50/80 hover:bg-purple-100 rounded-xl transition-colors flex items-center gap-1 border border-purple-200"
              >
                <span>UI Styleguide</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#6d28d9]" />
              </Link>

              {currentRole === 'seller' ? (
                <>
                  <Link
                    to="/seller/dashboard"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-[#86124e] hover:bg-rose-50/60 rounded-xl transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
                    <span>Seller Hub</span>
                  </Link>
                  <Link
                    to="/seller/create"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#86124e] hover:bg-[#720e41] rounded-xl transition-colors shadow-xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-white" />
                    <span>Post DeadStock</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/buyer/dashboard"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-[#6d28d9] hover:bg-purple-50 rounded-xl transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
                    <span>Buyer Hub</span>
                  </Link>
                  <Link
                    to="/buyer/enquiries"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-[#86124e] hover:bg-rose-50/60 rounded-xl transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                    <span>My Enquiries</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right Area: B2B/B2C Mode Switcher, Account, Status */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* B2B or B2C Mode Switch Button (Replaces Buyer/Seller Switcher) */}
            <div
              className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold shadow-xs"
              role="group"
              aria-label="Commerce Mode Switcher"
            >
              <button
                type="button"
                onClick={() => setCommerceMode('B2B')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  commerceMode === 'B2B'
                    ? 'bg-[#6d28d9] text-white shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
                title="B2B Wholesale Mode: Bulk cartons & pallet clearance"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>B2B</span>
                <span className={`hidden md:inline text-[9px] px-1 py-0.2 rounded font-black ${
                  commerceMode === 'B2B' ? 'bg-white/20 text-white' : 'text-slate-400'
                }`}>
                  Wholesale
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCommerceMode('B2C')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  commerceMode === 'B2C'
                    ? 'bg-[#86124e] text-white shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
                title="B2C Retail Mode: Single units & instant flash deals"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>B2C</span>
                <span className={`hidden md:inline text-[9px] px-1 py-0.2 rounded font-black ${
                  commerceMode === 'B2C' ? 'bg-white/20 text-white' : 'text-slate-400'
                }`}>
                  Retail
                </span>
              </button>
            </div>

            {/* Firebase backend status indicator button */}
            <button
              onClick={() => setIsConfigModalOpen(true)}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                isConfigured
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200'
              }`}
              title="Click to configure or test Firebase Firestore connection"
            >
              <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>{isConfigured ? 'Firebase Live' : 'Demo Mode (Firebase)'}</span>
            </button>

            {/* Profile Dropdown / Auth CTA */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs uppercase">
                    {currentUser.full_name.charAt(0)}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 leading-none">
                      {currentUser.full_name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      {currentUser.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50"
                    onMouseLeave={() => setIsDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser.full_name}</p>
                      <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-100 text-slate-700">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        Role: {currentUser.role}
                      </span>
                    </div>

                    {currentUser.role === 'seller' ? (
                      <>
                        <Link
                          to="/seller/dashboard"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
                          <span>My Listings & Inbox</span>
                        </Link>
                        <Link
                          to="/seller/create"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50"
                        >
                          <PlusCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Create Listing</span>
                        </Link>
                      </>
                    ) : (
                      <Link
                        to="/buyer/enquiries"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                        <span>My Enquiries</span>
                      </Link>
                    )}

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Firebase Connection & Setup Modal */}
      <FirebaseConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
      />
    </nav>
  );
};
