import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu as MenuIcon,
  X,
  LayoutDashboard,
  Clock,
  Receipt,
  Users,
  Utensils,
  UtensilsCrossed,
  Layers,
  Settings as SettingsIcon,
  LogOut,
  ExternalLink,
  ShieldCheck,
  ChevronsUpDown,
  Bell,
  PanelLeftClose,
  Sparkles,
  Calendar,
  Store
} from 'lucide-react';
import { api } from '../services/api';
import { useSettings } from '../context/SettingsContext';

export default function AdminNavbar({ title = 'Admin Console', badge = 'Live Kitchen' }) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const shopName = settings?.shopName || settings?.restaurantName || 'Gourmet Feast';
  const shopLogo = settings?.logo || '';

  useEffect(() => {
    // Load live pending orders count for sidebar badge
    api.getOrders()
      .then((ords) => {
        if (Array.isArray(ords)) {
          const count = ords.filter((o) => o.status === 'pending').length;
          setPendingOrdersCount(count);
        }
      })
      .catch(() => {});
  }, [location.pathname]);

  const handleLogout = () => {
    api.adminLogout();
    navigate('/admin/login');
  };

  const mainNavLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/orders', label: 'Live Orders', icon: Clock, badgeCount: pendingOrdersCount },
    { to: '/admin/transactions', label: 'Transactions', icon: Receipt },
    { to: '/admin/menu', label: 'Menu Dishes', icon: Utensils },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/customers', label: 'Customers', icon: Users },
  ];

  const otherNavLinks = [
    { to: '/admin/settings', label: 'Settings & QR', icon: SettingsIcon },
  ];

  const renderNavLinks = (isMobile = false) => (
    <div className="space-y-1">
      {mainNavLinks.map((link) => {
        const isActive = location.pathname === link.to;
        const Icon = link.icon;
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={() => isMobile && setMobileDrawerOpen(false)}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-xs font-semibold ${
              isActive
                ? 'bg-[#fceae4] text-[#ea580c] font-black shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#ea580c]' : 'text-gray-400'}`} />
              <span className="truncate">{link.label}</span>
            </div>
            {link.badgeCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-amber-500 text-white shrink-0">
                {link.badgeCount}
              </span>
            )}
          </Link>
        );
      })}

      <div className="pt-4 pb-1">
        <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider px-3 mb-1.5">
          Other
        </p>
      </div>

      {otherNavLinks.map((link) => {
        const isActive = location.pathname === link.to;
        const Icon = link.icon;
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={() => isMobile && setMobileDrawerOpen(false)}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-xs font-semibold ${
              isActive
                ? 'bg-[#fceae4] text-[#ea580c] font-black shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#ea580c]' : 'text-gray-400'}`} />
              <span className="truncate">{link.label}</span>
            </div>
          </Link>
        );
      })}

      <Link
        to="/"
        target="_blank"
        onClick={() => isMobile && setMobileDrawerOpen(false)}
        className="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-xs font-semibold text-gray-600 hover:text-brand-600 hover:bg-gray-50"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ExternalLink className="w-4 h-4 shrink-0 text-gray-400" />
          <span className="truncate">Customer Menu</span>
        </div>
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Live</span>
      </Link>
    </div>
  );

  return (
    <>
      {/* ============================================================== */}
      {/* DESKTOP PERSISTENT SIDE NAVBAR (W-64) - Matches Velvet Mockup   */}
      {/* ============================================================== */}
      <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 bg-white border-r border-gray-100 z-40 overflow-y-auto justify-between p-4 shadow-xs select-none">
        
        {/* Top Section */}
        <div className="space-y-4">
          
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 pt-1 pb-2">
            <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
              {shopLogo ? (
                <img
                  src={shopLogo}
                  alt={shopName}
                  className="w-8 h-8 rounded-xl object-contain border border-gray-100 p-0.5 bg-white shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white flex items-center justify-center font-black shrink-0 shadow-md shadow-brand-500/20">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
              )}
              <span className="font-black text-base text-gray-900 tracking-tight truncate">
                {shopName}
              </span>
            </Link>
            <div className="p-1 rounded-lg text-gray-400 hover:text-gray-600">
              <PanelLeftClose className="w-4 h-4" />
            </div>
          </div>

          {/* STORE Selector Card (matches Velvet Store card in mockup) */}
          <div className="bg-gray-50/80 p-2.5 rounded-2xl border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-brand-600 flex items-center justify-center font-bold shrink-0 text-xs">
                <Store className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Store</p>
                <h4 className="text-xs font-bold text-gray-900 truncate">{shopName}</h4>
              </div>
            </div>
            <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          </div>

          {/* MAIN MENU Navigation Links */}
          <div className="pt-2">
            <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider px-3 mb-2">
              Main Menu
            </p>
            {renderNavLinks(false)}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-4 space-y-3">
          
          {/* SETUP STORE Card (matches 6/7 steps complete card in mockup) */}
          <div className="bg-gray-50/90 p-3.5 rounded-2xl border border-gray-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Setup Store</span>
              <span className="text-[10px] font-black text-[#ea580c]">6/7 complete</span>
            </div>
            <div className="w-full bg-gray-200/70 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#ea580c] h-full rounded-full w-[85%] transition-all" />
            </div>
            <Link
              to="/admin/settings"
              className="w-full py-1.5 rounded-xl bg-white border border-gray-200 hover:border-brand-300 text-center text-xs font-bold text-gray-700 hover:text-brand-600 transition-colors block shadow-2xs"
            >
              Setup
            </Link>
          </div>

          {/* Admin User / Logout Card */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-amber-500 text-white font-black text-xs flex items-center justify-center shrink-0">
                A
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 truncate">Store Admin</p>
                <p className="text-[10px] text-gray-400 truncate">Manager</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Logout Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

      </aside>

      {/* ============================================================== */}
      {/* DESKTOP TOP BAR (Sticky, Header Area inside lg:pl-64)          */}
      {/* ============================================================== */}
      <header className="hidden lg:block bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left Title & Status Badge */}
          <div className="flex items-center gap-3">
            <h2 className="text-base font-extrabold text-gray-900">{title}</h2>
            {badge && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 border border-brand-200/60">
                {badge}
              </span>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600">
              <Calendar className="w-3.5 h-3.5 text-brand-600" />
              <span>{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>

            <Link
              to="/"
              target="_blank"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ea580c] hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              <span>Open Sales</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl border border-gray-200 hover:bg-rose-50 hover:text-rose-600 text-gray-500 transition-colors"
              title="Logout Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* MOBILE TOP BAR (Visible only on < lg screens)                   */}
      {/* ============================================================== */}
      <header className="lg:hidden bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
        <div className="px-3 sm:px-6 flex items-center justify-between h-16 gap-3">
          
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="p-2 -ml-1 text-gray-700 hover:bg-gray-100 rounded-xl min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label="Open Side Navbar"
            >
              <MenuIcon className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              {shopLogo ? (
                <img
                  src={shopLogo}
                  alt={shopName}
                  className="w-8 h-8 rounded-xl object-contain bg-white border border-gray-200 p-0.5"
                />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center font-bold">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
              )}
              <span className="font-black text-sm text-gray-900 truncate">{shopName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              className="px-2.5 py-1.5 rounded-lg bg-orange-50 text-[#ea580c] text-xs font-bold flex items-center gap-1"
            >
              <span>Menu</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* MOBILE SLIDE-OVER DRAWER                                       */}
      {/* ============================================================== */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />

          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-4 z-10 animate-in slide-in-from-left duration-200">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center font-bold">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-gray-900">Admin Console</h3>
                    <p className="text-[10px] text-gray-400">{shopName}</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg min-w-[40px] min-h-[40px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* STORE Selector Card */}
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-brand-600 flex items-center justify-center font-bold shrink-0 text-xs">
                    🏪
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Store</p>
                    <h4 className="text-xs font-bold text-gray-900 truncate">{shopName}</h4>
                  </div>
                </div>
              </div>

              {/* Nav links */}
              {renderNavLinks(true)}
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-2">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 min-h-[44px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
