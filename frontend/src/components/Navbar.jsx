import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, UtensilsCrossed, ShieldCheck, Menu as MenuIcon, X, Table, Home as HomeIcon, BookOpen, User, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { totalItemsCount, tableNumber, setTableNumber, orderType, setOrderType } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, setAuthModalOpen, logout } = useAuth();
  const location = useLocation();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isEditingTable, setIsEditingTable] = useState(false);
  const [tempTable, setTempTable] = useState(tableNumber);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleTableSave = () => {
    if (tempTable && tempTable.trim()) {
      setTableNumber(tempTable.trim());
    }
    setIsEditingTable(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* Left: Mobile Hamburger & Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              {!isAdminRoute && (
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="p-2 -ml-1 rounded-xl text-gray-700 hover:bg-gray-100 md:hidden flex items-center justify-center min-w-[44px] min-h-[44px]"
                  aria-label="Open Navigation Menu"
                >
                  <MenuIcon className="w-6 h-6" />
                </button>
              )}

              <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform shrink-0">
                  <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-base sm:text-xl tracking-tight text-gray-900 group-hover:text-brand-600 transition-colors whitespace-nowrap">
                      Gourmet<span className="text-brand-500">Feast</span>
                    </span>
                    <span className="hidden xs:inline-block text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-50 text-brand-600 border border-brand-200">
                      Menu
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 hidden sm:block">Digital QR & WhatsApp Ordering</p>
                </div>
              </Link>
            </div>

            {/* Center: Table & Dining Mode Pill (Hidden on mobile to ensure clean spacing, visible on desktop/tablet) */}
            {!isAdminRoute && (
              <div className="hidden md:flex items-center gap-1 sm:gap-2 bg-gray-100/80 p-1 sm:p-1.5 rounded-full border border-gray-200/80 text-xs">
                {/* Table selector */}
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white shadow-xs font-semibold text-gray-800">
                  <Table className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  {isEditingTable ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-gray-500">T#</span>
                      <input
                        type="text"
                        className="w-8 px-1 py-0.5 border border-brand-400 rounded text-center text-xs font-bold text-brand-600 focus:outline-none"
                        value={tempTable}
                        onChange={(e) => setTempTable(e.target.value)}
                        onBlur={handleTableSave}
                        onKeyDown={(e) => e.key === 'Enter' && handleTableSave()}
                        autoFocus
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setTempTable(tableNumber);
                        setIsEditingTable(true);
                      }}
                      className="cursor-pointer hover:text-brand-600 font-bold text-xs"
                      title="Tap to change table"
                    >
                      Table #{tableNumber}
                    </button>
                  )}
                </div>

                {/* Dine-in vs Takeaway toggle (hidden on very small 320px screens, visible on 375px+) */}
                <div className="hidden xs:flex rounded-full overflow-hidden border border-gray-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setOrderType('dine_in')}
                    className={`px-2 sm:px-3 py-1 text-[11px] font-bold transition-colors ${
                      orderType === 'dine_in' ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Dine-In
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('takeaway')}
                    className={`px-2 sm:px-3 py-1 text-[11px] font-bold transition-colors ${
                      orderType === 'takeaway' ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Takeaway
                  </button>
                </div>
              </div>
            )}

            {/* Right: Actions */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {!isAdminRoute ? (
                <>
                  <Link
                    to="/menu"
                    className={`text-xs sm:text-sm font-bold px-3 py-2 rounded-xl transition-colors hidden md:inline-flex ${
                      location.pathname === '/menu' ? 'text-brand-600 bg-brand-50' : 'text-gray-700 hover:text-brand-600'
                    }`}
                  >
                    Full Menu
                  </Link>

                  {/* Favorites / Wishlist */}
                  <Link
                    to="/wishlist"
                    className="relative p-2.5 rounded-full text-gray-700 hover:text-brand-600 hover:bg-gray-100 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                    aria-label="Wishlist"
                  >
                    <Heart className="w-5 h-5" />
                    {wishlistCount > 0 && (
                      <span className="absolute 0 top-0.5 right-0.5 w-4 h-4 sm:w-5 sm:h-5 bg-rose-500 text-white text-[10px] sm:text-xs font-bold rounded-full flex items-center justify-center">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  {/* Cart */}
                  <Link
                    to="/cart"
                    className="relative flex items-center gap-1.5 px-3 py-2 rounded-full bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-brand-500/25 transition-all active:scale-95 min-h-[40px]"
                    aria-label="Shopping Cart"
                  >
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="font-extrabold">{totalItemsCount}</span>
                  </Link>

                  {/* Admin Icon */}
                  <Link
                    to="/admin/dashboard"
                    className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors hidden sm:flex items-center justify-center min-w-[40px] min-h-[40px]"
                    title="Staff & Admin Portal"
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </Link>

                  {/* Firebase User Authentication Button */}
                  {currentUser ? (
                    <div className="flex items-center gap-1.5 pl-1.5 border-l border-gray-200">
                      {currentUser.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt="avatar"
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand-50 text-brand-600 font-black text-xs flex items-center justify-center border border-brand-200">
                          {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
                        </div>
                      )}
                      <button
                        onClick={logout}
                        className="text-[11px] text-gray-400 hover:text-rose-600 font-bold hidden lg:inline"
                        title="Sign Out"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAuthModalOpen(true)}
                      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-gray-200 hover:border-brand-500 hover:bg-brand-50/50 text-gray-700 hover:text-brand-600 text-xs font-bold transition-all min-h-[38px]"
                    >
                      <User className="w-4 h-4 text-brand-500" />
                      <span className="hidden sm:inline">Sign In</span>
                    </button>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/"
                    className="text-xs font-bold px-3 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    ← Customer Menu
                  </Link>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* Modern Mobile Slide-Over Drawer Navigation */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Drawer content */}
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-5 z-10 animate-in slide-in-from-left duration-200 overflow-y-auto">
            <div className="space-y-5">
              
              {/* 1. Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-black text-gray-900 text-base tracking-tight block leading-tight">
                      Gourmet<span className="text-brand-500">Feast</span>
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium">Digital Menu & Ordering</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl min-w-[40px] min-h-[40px] flex items-center justify-center transition-colors"
                  aria-label="Close Navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 2. User Authentication Card */}
              {currentUser ? (
                <div className="p-3.5 bg-gradient-to-br from-brand-50/70 to-amber-50/40 rounded-2xl border border-brand-100/80 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt="profile"
                        className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-brand-500 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                        {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-black text-xs text-gray-900 truncate">
                        {currentUser.displayName || 'Customer'}
                      </p>
                      <p className="text-[10px] text-gray-500 truncate">
                        {currentUser.email || currentUser.phoneNumber}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2.5 text-center">
                  <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center mx-auto">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900">Welcome Diner!</h4>
                    <p className="text-[11px] text-gray-500 leading-snug mt-0.5">
                      Sign in for 1-click orders and saved favorites
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-md shadow-brand-500/25 active:scale-98 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Sign In / Create Account</span>
                  </button>
                </div>
              )}

              {/* 3. Dining Mode & Table Configuration */}
              <div className="p-3.5 bg-gray-50/90 rounded-2xl border border-gray-200/80 space-y-2.5">
                <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider block">
                  Dining Preference
                </span>

                {/* Segmented Switch: Dine In vs Takeaway */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-white rounded-xl border border-gray-200/80">
                  <button
                    type="button"
                    onClick={() => setOrderType('dine_in')}
                    className={`py-1.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                      orderType === 'dine_in'
                        ? 'bg-brand-500 text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>🍽️ Dine-In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('takeaway')}
                    className={`py-1.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                      orderType === 'takeaway'
                        ? 'bg-brand-500 text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>🛍️ Takeaway</span>
                  </button>
                </div>

                {/* Table selector for Dine-in */}
                {orderType === 'dine_in' ? (
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="font-bold text-gray-700">Assigned Table:</span>
                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-gray-200 shadow-2xs">
                      <span className="font-black text-brand-600 text-xs">#</span>
                      <input
                        type="text"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="w-10 text-center font-black text-gray-900 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-gray-500 pt-1 text-center font-medium">
                    ✓ Self-pickup at counter (no table number needed)
                  </p>
                )}
              </div>

              {/* 4. Navigation Links */}
              <nav className="space-y-1.5 text-xs font-bold text-gray-700 pt-1">
                <Link
                  to="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all min-h-[46px] ${
                    location.pathname === '/'
                      ? 'bg-brand-50 text-brand-600 font-black'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <HomeIcon className="w-4 h-4 shrink-0" />
                  <span>Home</span>
                </Link>

                <Link
                  to="/menu"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all min-h-[46px] ${
                    location.pathname === '/menu'
                      ? 'bg-brand-50 text-brand-600 font-black'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Explore Full Menu</span>
                  </div>
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 font-extrabold">
                    Dishes
                  </span>
                </Link>

                <Link
                  to="/wishlist"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all min-h-[46px] ${
                    location.pathname === '/wishlist'
                      ? 'bg-brand-50 text-brand-600 font-black'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4 shrink-0" />
                    <span>Saved Favorites</span>
                  </div>
                  {wishlistCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/cart"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all min-h-[46px] ${
                    location.pathname === '/cart'
                      ? 'bg-brand-50 text-brand-600 font-black'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>Order Cart</span>
                  </div>
                  {totalItemsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-brand-500 text-white text-[11px] font-black">
                      {totalItemsCount}
                    </span>
                  )}
                </Link>
              </nav>
            </div>

            {/* 5. Bottom Staff / Admin Console */}
            <div className="pt-4 border-t border-gray-100 mt-4">
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-2.5 text-xs font-bold text-gray-500 hover:text-gray-900 p-2.5 rounded-xl hover:bg-gray-50 transition-colors min-h-[44px]"
              >
                <div className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-brand-600" />
                </div>
                <div>
                  <span className="block text-gray-900 font-extrabold text-[11px]">Staff & Admin Portal</span>
                  <span className="text-[10px] text-gray-400">Kitchen & order management</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
