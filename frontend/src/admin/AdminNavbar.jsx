import React, { useState } from 'react';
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
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { useSettings } from '../context/SettingsContext';

export default function AdminNavbar({ title = 'Admin Console', badge = 'Live Kitchen' }) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const shopName = settings?.shopName || settings?.restaurantName || 'Gourmet Feast';
  const shopLogo = settings?.logo || '';

  const handleLogout = () => {
    api.adminLogout();
    navigate('/admin/login');
  };

  const navLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/orders', label: 'Live Orders', icon: Clock },
    { to: '/admin/transactions', label: 'Transactions', icon: Receipt },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/menu', label: 'Menu Dishes', icon: Utensils },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/settings', label: 'Settings & QR', icon: SettingsIcon },
  ];

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
            
            {/* Left: Brand Identity & Title */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="p-2 -ml-1 text-gray-700 hover:bg-gray-100 rounded-xl lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center"
                aria-label="Open Admin Menu"
              >
                <MenuIcon className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2.5">
                {shopLogo ? (
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-contain bg-white border border-gray-200 p-0.5 shadow-xs"
                  />
                ) : (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-brand-500/20">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                )}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-sm sm:text-base text-gray-900 tracking-tight whitespace-nowrap">
                      {shopName}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-50 text-brand-600 border border-brand-200 hidden xs:inline-block">
                      Admin
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-400 font-semibold truncate hidden sm:block">
                    {title} {badge && `• ${badge}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Center: Desktop Horizontal Navigation Tabs */}
            <nav className="hidden lg:flex items-center gap-1 bg-gray-100/80 p-1.5 rounded-2xl border border-gray-200/70 text-xs font-bold">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-brand-500 text-white shadow-sm font-black'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/"
                target="_blank"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors"
                title="View Live Customer Menu"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Customer Menu</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl border border-rose-200 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Medium Screen Horizontal Sub-Nav (for tablets 768px-1024px) */}
        <div className="hidden md:flex lg:hidden max-w-7xl mx-auto px-4 sm:px-6 items-center gap-1 overflow-x-auto no-scrollbar border-t border-gray-100 text-xs font-bold py-2 bg-gray-50/50">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-xs font-black'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Mobile Slide-over Drawer for Admin */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />

          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-5 z-10 animate-in slide-in-from-left duration-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center font-bold">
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

              <nav className="space-y-1.5 text-xs font-bold">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.to;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all min-h-[48px] ${
                        isActive
                          ? 'bg-brand-500 text-white shadow-sm font-extrabold'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-2">
              <Link
                to="/"
                target="_blank"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 min-h-[44px]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Customer Menu</span>
              </Link>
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
