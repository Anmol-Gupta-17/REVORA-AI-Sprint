import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';
import { useMarketplace } from '../../context/MarketplaceContext';
import { UserRole } from '../../types';
import {
  Home,
  Grid,
  ShoppingBag,
  Clock,
  User,
  LayoutDashboard,
  Package,
  Inbox,
  CalendarCheck,
  Boxes,
  Building2,
  Zap,
} from 'lucide-react';

export interface BottomNavProps {
  role?: UserRole;
  onRoleSwitch?: () => void;
}

interface NavLinkItem {
  to: string;
  label: string;
  icon: any;
  badge?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ role = 'buyer', onRoleSwitch }) => {
  const cartCount = useCartStore((state) => state.getTotalCount());
  const { commerceMode, setCommerceMode } = useMarketplace();

  const buyerLinks: NavLinkItem[] = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/search', label: 'Categories', icon: Grid },
    { to: '/orders', label: 'Orders', icon: Clock },
    { to: '/basket', label: 'Basket', icon: ShoppingBag, badge: cartCount },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const sellerLinks: NavLinkItem[] = [
    { to: '/seller/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/seller/listings', label: 'My Lots', icon: Package },
    { to: '/seller/inbox', label: 'Enquiries', icon: Inbox },
    { to: '/seller/plan', label: 'Clearance', icon: CalendarCheck },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const links: NavLinkItem[] = role === 'seller' ? sellerLinks : buyerLinks;

  return (
    <>
      {/* Mobile Bottom Navigation Bar (fixed at 390px bottom viewport) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 safe-area-bottom shadow-lg"
      >
        <div className="flex items-center justify-around h-14 px-2">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `tap-target flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                    isActive ? 'text-[#6d28d9]' : 'text-slate-400 hover:text-slate-700'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="relative">
                      <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                      {link.badge !== undefined && link.badge > 0 && (
                        <span className="absolute -top-1.5 -right-2 bg-rose-600 text-white font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                          {link.badge}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] mt-0.5 tracking-tight ${isActive ? 'font-black' : 'font-semibold'}`}>
                      {link.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Desktop Left Sidebar (Transforms seamlessly on md/lg screens) */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-white border-r border-slate-200 min-h-screen p-5 fixed top-0 bottom-0 left-0 z-30 justify-between">
        <div className="space-y-6">
          {/* Logo brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#6d28d9] flex items-center justify-center text-white shadow-md shadow-[#6d28d9]/25">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-black text-slate-900 tracking-tight block leading-tight">
                Revora<span className="text-[#6d28d9]">.</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Revive value, Recover Cash
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
              {role === 'seller' ? 'Seller Management' : 'Quick Commerce'}
            </span>
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#6d28d9] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </div>
                      {link.badge !== undefined && link.badge > 0 && (
                        <span
                          className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                            isActive ? 'bg-white text-[#6d28d9]' : 'bg-[#6d28d9] text-white'
                          }`}
                        >
                          {link.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* B2B / B2C Switcher Card */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700">Market Mode:</span>
            <span
              className={`font-black uppercase px-2 py-0.5 rounded border text-[10px] ${
                commerceMode === 'B2B'
                  ? 'bg-purple-100 text-[#6d28d9] border-purple-200'
                  : 'bg-rose-100 text-[#86124e] border-rose-200'
              }`}
            >
              {commerceMode} {commerceMode === 'B2B' ? 'Wholesale' : 'Retail'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setCommerceMode('B2B')}
              className={`py-1.5 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer ${
                commerceMode === 'B2B'
                  ? 'bg-[#6d28d9] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-3 h-3" />
              <span>B2B</span>
            </button>
            <button
              type="button"
              onClick={() => setCommerceMode('B2C')}
              className={`py-1.5 px-2 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer ${
                commerceMode === 'B2C'
                  ? 'bg-[#86124e] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Zap className="w-3 h-3 text-amber-300" />
              <span>B2C</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default BottomNav;
