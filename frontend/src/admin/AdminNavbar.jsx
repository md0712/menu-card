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
  PanelLeftClose,
  PanelLeftOpen,
  Store,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { useSettings } from '../context/SettingsContext';

export default function AdminNavbar({ title = 'Admin Console', badge = 'Live Kitchen' }) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('admin_sidebar_collapsed') === 'true';
  });

  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const shopName = settings?.shopName || settings?.restaurantName || 'Gourmet Feast';
  const shopLogo = settings?.logo || '';

  // Synchronize HTML root class for smooth layout padding transition
  useEffect(() => {
    if (isCollapsed) {
      document.documentElement.classList.add('sidebar-collapsed');
      localStorage.setItem('admin_sidebar_collapsed', 'true');
    } else {
      document.documentElement.classList.remove('sidebar-collapsed');
      localStorage.setItem('admin_sidebar_collapsed', 'false');
    }
  }, [isCollapsed]);

  useEffect(() => {
    // Load live pending orders count for badge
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

  return (
    <>
      {/* ============================================================== */}
      {/* DESKTOP SIDE NAVBAR (w-64 expanded, w-20 collapsed)            */}
      {/* ============================================================== */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 bg-white border-r border-gray-100 z-40 overflow-y-auto sidebar-scroll justify-between transition-all duration-300 ease-in-out select-none ${
          isCollapsed ? 'w-20 p-3 items-center' : 'w-64 p-4'
        }`}
      >
        {/* Top Header & Links */}
        <div className={`space-y-4 w-full ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
          
          {/* Brand Header with Interactive Collapse Button */}
          <div
            className={`flex items-center pt-1 pb-1 ${
              isCollapsed ? 'flex-col gap-2 justify-center w-full' : 'justify-between px-2'
            }`}
          >
            <Link
              to="/admin/dashboard"
              className={`flex items-center gap-2.5 min-w-0 ${isCollapsed ? 'justify-center' : ''}`}
              title={shopName}
            >
              {shopLogo ? (
                <img
                  src={shopLogo}
                  alt={shopName}
                  className="w-9 h-9 rounded-xl object-contain border border-gray-100 p-0.5 bg-white shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white flex items-center justify-center font-black shrink-0 shadow-md shadow-brand-500/20">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
              )}
              {!isCollapsed && (
                <span className="font-black text-base text-gray-900 tracking-tight truncate">
                  {shopName}
                </span>
              )}
            </Link>

            {/* Interactive Toggle Button [ |< ] */}
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1.5 rounded-xl text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 text-brand-600" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* STORE Selector Card */}
          {isCollapsed ? (
            <div
              className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-brand-600 font-bold shrink-0 shadow-2xs"
              title={`Store: ${shopName}`}
            >
              <Store className="w-4 h-4" />
            </div>
          ) : (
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
          )}

          {/* MAIN MENU Navigation */}
          <div className="w-full pt-1">
            {!isCollapsed && (
              <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider px-3 mb-2">
                Main Menu
              </p>
            )}

            <div className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
              {mainNavLinks.map((link) => {
                const isActive = location.pathname === link.to;
                const Icon = link.icon;

                if (isCollapsed) {
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                        isActive
                          ? 'bg-[#fceae4] text-[#ea580c] shadow-xs'
                          : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                      title={link.label}
                    >
                      <Icon className="w-4 h-4" />
                      {link.badgeCount > 0 && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-500 rounded-full border-2 border-white" />
                      )}
                    </Link>
                  );
                }

                return (
                  <Link
                    key={link.to}
                    to={link.to}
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
            </div>

            {/* Other Section */}
            <div className={`pt-4 pb-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
              {!isCollapsed && (
                <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider px-3 mb-1.5">
                  Other
                </p>
              )}

              <div className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
                {otherNavLinks.map((link) => {
                  const isActive = location.pathname === link.to;
                  const Icon = link.icon;

                  if (isCollapsed) {
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#fceae4] text-[#ea580c] shadow-xs'
                            : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                        title={link.label}
                      >
                        <Icon className="w-4 h-4" />
                      </Link>
                    );
                  }

                  return (
                    <Link
                      key={link.to}
                      to={link.to}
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

                {/* External link to customer menu */}
                {isCollapsed ? (
                  <Link
                    to="/"
                    target="_blank"
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-gray-500 hover:text-brand-600 hover:bg-gray-50 transition-all"
                    title="Open Customer Menu (Live)"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    to="/"
                    target="_blank"
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-xs font-semibold text-gray-600 hover:text-brand-600 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ExternalLink className="w-4 h-4 shrink-0 text-gray-400" />
                      <span className="truncate">Customer Menu</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Live</span>
                  </Link>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Section */}
        <div className={`pt-4 w-full ${isCollapsed ? 'flex flex-col items-center space-y-3' : 'space-y-3'}`}>
          
          {/* SETUP STORE Card */}
          {isCollapsed ? (
            <Link
              to="/admin/settings"
              className="w-11 h-11 rounded-xl bg-orange-50 text-brand-600 flex items-center justify-center hover:bg-orange-100 transition-colors"
              title="Setup Store (6/7 complete)"
            >
              <Sparkles className="w-4 h-4" />
            </Link>
          ) : (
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
          )}

          {/* Admin User / Logout */}
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-2 pt-2 border-t border-gray-100 w-full">
              <div
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-600 to-amber-500 text-white font-black text-xs flex items-center justify-center shrink-0"
                title="Store Admin (Manager)"
              >
                A
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Logout Admin"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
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
                className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Logout Admin"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </aside>

      {/* ============================================================== */}
      {/* DESKTOP TOP HEADER (Sticky title bar)                           */}
      {/* ============================================================== */}
      <header className="hidden lg:block bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-extrabold text-gray-900">{title}</h2>
            {badge && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 border border-brand-200/60">
                {badge}
              </span>
            )}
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
              className="p-2 -ml-1 text-gray-700 hover:bg-gray-100 rounded-xl min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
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
              <div className="min-w-0">
                <span className="font-black text-sm text-gray-900 truncate block leading-tight">{shopName}</span>
                <span className="text-[10px] text-gray-400 font-semibold truncate block">{title}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              to="/"
              target="_blank"
              className="px-3 py-2 rounded-xl bg-orange-50 text-[#ea580c] text-xs font-bold flex items-center gap-1 min-h-[40px]"
            >
              <span>Menu</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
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

          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-4 z-10 animate-in slide-in-from-left duration-200 sidebar-scroll overflow-y-auto">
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
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* STORE Selector Card */}
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-brand-600 flex items-center justify-center font-bold shrink-0 text-xs">
                    <Store className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Store</p>
                    <h4 className="text-xs font-bold text-gray-900 truncate">{shopName}</h4>
                  </div>
                </div>
              </div>

              {/* Navigation links */}
              <div className="space-y-1">
                {mainNavLinks.map((link) => {
                  const isActive = location.pathname === link.to;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileDrawerOpen(false)}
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

                <div className="pt-3 pb-1">
                  <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider px-3 mb-1">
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
                      onClick={() => setMobileDrawerOpen(false)}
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
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all text-xs font-semibold text-gray-600 hover:text-brand-600 hover:bg-gray-50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ExternalLink className="w-4 h-4 shrink-0 text-gray-400" />
                    <span className="truncate">Customer Menu</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Live</span>
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-2">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 min-h-[44px] cursor-pointer"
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
