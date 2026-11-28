import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu as MenuIcon,
  X,
  LayoutDashboard,
  Clock,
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
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/menu', label: 'Menu Dishes', icon: Utensils },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/settings', label: 'Settings & QR', icon: SettingsIcon },
  ];

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            
            {/* Left: Mobile Drawer Trigger & Title */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="p-2 -ml-1 text-gray-700 hover:bg-gray-100 rounded-xl md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label="Open Admin Menu"
              >
                <MenuIcon className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                {shopLogo ? (
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="w-7 h-7 rounded-lg object-contain bg-white border border-gray-200"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white shrink-0 shadow-2xs">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                )}
                <span className="font-black text-sm sm:text-base text-gray-900 truncate">
                  {title}
                </span>
                <span className="hidden sm:inline-block text-[11px] text-gray-400 font-bold">
                  ({shopName})
                </span>
                {badge && (
                  <span className="hidden xs:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    ● {badge}
                  </span>
                )}
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-rose-600 hover:bg-rose-50 px-2.5 sm:px-3 py-1.5 rounded-lg border border-rose-100 min-h-[36px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Horizontal Navigation Tabs */}
        <div className="hidden md:flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 items-center gap-1 overflow-x-auto no-scrollbar border-t border-gray-100 text-xs font-bold py-2">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-xs'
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
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />

          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-5 z-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-gray-900">Admin Console</h3>
                    <p className="text-[10px] text-gray-400">Kitchen & Store CMS</p>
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
