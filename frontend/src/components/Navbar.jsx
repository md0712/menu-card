import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, UtensilsCrossed, ShieldCheck, Menu as MenuIcon, X, Table, Home as HomeIcon, BookOpen, User, LogOut, Clock, Phone, Pencil, MapPin, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

export default function Navbar() {
  const { totalItemsCount, tableNumber, setTableNumber, orderType, setOrderType, customerAddress, setCustomerAddress } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, setAuthModalOpen, updateCustomerProfile, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailName, setDetailName] = useState('');
  const [detailPhone, setDetailPhone] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const openCustomerDetailsModal = () => {
    setDetailName(currentUser?.displayName || '');
    setDetailPhone(currentUser?.phoneNumber || '');
    setDetailAddress(customerAddress || '');
    setDetailsSaved(false);
    setDetailsError('');
    setMobileDrawerOpen(false);
    setDetailsModalOpen(true);
  };

  const handleSaveCustomerDetails = (e) => {
    e.preventDefault();
    const trimmedPhone = detailPhone.trim();
    if (settings?.requireCustomerPhone !== false && !trimmedPhone) {
      setDetailsError('Please enter your mobile number.');
      return;
    }
    if (settings?.requireCustomerName && !detailName.trim()) {
      setDetailsError('Please enter your name.');
      return;
    }
    updateCustomerProfile({
      displayName: detailName.trim(),
      phoneNumber: trimmedPhone || currentUser?.phoneNumber || '',
    });
    setCustomerAddress(detailAddress.trim());
    setDetailsError('');
    setDetailsSaved(true);
    setTimeout(() => {
      setDetailsSaved(false);
      setDetailsModalOpen(false);
    }, 800);
  };
  const [isEditingTable, setIsEditingTable] = useState(false);
  const [tempTable, setTempTable] = useState(tableNumber);

  const rawShopName = settings?.shopName || settings?.restaurantName || 'Gourmet Feast';
  const shopName = /wowffle/i.test(rawShopName) ? 'Gourmet Feast' : rawShopName;
  const shopLogo = /wowffle/i.test(settings?.logo || '') ? '' : (settings?.logo || '');
  const rawTagline = settings?.tagline || 'Digital QR & WhatsApp Ordering';
  const shopTagline = /wowffle/i.test(rawShopName) ? 'Digital QR & WhatsApp Ordering' : rawTagline;

  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleTableSave = () => {
    if (tempTable && tempTable.trim()) {
      setTableNumber(tempTable.trim());
    }
    setIsEditingTable(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs w-full overflow-x-clip">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 h-16 sm:h-20">
            
            {/* Left: Mobile Hamburger & Logo */}
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
              {!isAdminRoute && (
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="p-2 -ml-1 rounded-xl text-gray-700 hover:bg-gray-100 md:hidden flex items-center justify-center min-w-[40px] min-h-[40px] shrink-0"
                  aria-label="Open Navigation Menu"
                >
                  <MenuIcon className="w-5 h-5" />
                </button>
              )}

              <Link to="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
                {shopLogo ? (
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="h-9 sm:h-11 w-auto max-w-[110px] sm:max-w-[130px] rounded-xl object-contain bg-white p-1 border border-gray-100 shadow-md shadow-brand-500/10 group-hover:scale-105 transition-transform shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform shrink-0">
                    <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {shopName.toLowerCase().replace(/\s+/g, '') === 'gourmetfeast' ? (
                      <span className="font-extrabold text-sm xs:text-base sm:text-xl tracking-tight text-gray-900 group-hover:text-brand-600 transition-colors truncate">
                        Gourmet<span className="text-brand-500">Feast</span>
                      </span>
                    ) : (
                      <span className="font-extrabold text-sm xs:text-base sm:text-xl tracking-tight text-gray-900 group-hover:text-brand-600 transition-colors truncate">
                        {shopName}
                      </span>
                    )}
                    <span className="hidden sm:inline-block text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-50 text-brand-600 border border-brand-200 shrink-0">
                      Menu
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 hidden sm:block max-w-[200px] truncate">{shopTagline}</p>
                </div>
              </Link>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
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

                  {/* Quick link: Order Track & History */}
                  <Link
                    to="/orders"
                    className={`text-xs sm:text-sm font-bold px-3 py-2 rounded-xl transition-colors hidden md:inline-flex items-center gap-1.5 ${
                      location.pathname === '/orders' ? 'text-brand-600 bg-brand-50' : 'text-gray-700 hover:text-brand-600'
                    }`}
                    title="Track active orders and view order history"
                  >
                    <Clock className="w-3.5 h-3.5 text-brand-500" />
                    <span>Track & History</span>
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

                  {/* User Authentication Identification: Name (once entered) or Mobile Number */}
                  {currentUser ? (
                    <div className="flex items-center gap-1.5 pl-1 sm:pl-1.5 border-l border-gray-200">
                      {/* Compact mobile icon button that opens drawer to show full profile & Sign Out */}
                      <button
                        type="button"
                        onClick={() => setMobileDrawerOpen(true)}
                        className="sm:hidden w-9 h-9 rounded-full bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center shrink-0"
                        title={currentUser.displayName || currentUser.phoneNumber || ''}
                        aria-label="Account Profile"
                      >
                        {currentUser.displayName ? (
                          <span className="font-black text-xs">{currentUser.displayName[0].toUpperCase()}</span>
                        ) : (
                          <Phone className="w-4 h-4 text-brand-600" />
                        )}
                      </button>

                      {/* Full identification pill on tablet & desktop */}
                      <button
                        type="button"
                        onClick={openCustomerDetailsModal}
                        className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-800 text-xs font-black transition-colors cursor-pointer"
                        title="Edit Customer Details"
                      >
                        {currentUser.photoURL ? (
                          <img
                            src={currentUser.photoURL}
                            alt="avatar"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        ) : currentUser.displayName ? (
                          <User className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                        ) : (
                          <Phone className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                        )}
                        <span className="max-w-[130px] truncate">
                          {currentUser.displayName || currentUser.phoneNumber || currentUser.email}
                        </span>
                        <Pencil className="w-3 h-3 text-brand-500/80 shrink-0" />
                      </button>
                      <button
                        onClick={logout}
                        className="text-[11px] text-gray-400 hover:text-rose-600 font-bold hidden lg:inline px-1.5"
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
                  {shopLogo ? (
                    <img
                      src={shopLogo}
                      alt={shopName}
                      className="h-9 w-auto max-w-[120px] rounded-xl object-contain bg-white p-1 border border-gray-100 shadow-md shadow-brand-500/10 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20 shrink-0">
                      <UtensilsCrossed className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="font-black text-gray-900 text-base tracking-tight block leading-tight truncate">
                      {shopName}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium truncate block">
                      {shopTagline}
                    </span>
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

              {/* 2. Dining Mode & Table Configuration (Filtered by Admin Settings) */}
              {(() => {
                const enabledModes = [
                  settings?.enableTakeaway !== false && { id: 'takeaway', label: 'Takeaway' },
                  settings?.enableDineIn !== false && { id: 'dine_in', label: 'Dine-In' },
                  settings?.enableDelivery !== false && { id: 'delivery', label: 'Delivery' }
                ].filter(Boolean);

                if (enabledModes.length === 0) return null;

                return (
                  <div className="p-3.5 bg-gray-50/90 rounded-2xl border border-gray-200/80 space-y-2.5">
                    <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider block">
                      Order Preference
                    </span>

                    <div
                      className={`grid gap-1 p-1 bg-white rounded-xl border border-gray-200/80 ${
                        enabledModes.length === 1
                          ? 'grid-cols-1'
                          : enabledModes.length === 2
                          ? 'grid-cols-2'
                          : 'grid-cols-3'
                      }`}
                    >
                      {enabledModes.map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setOrderType(mode.id)}
                          className={`py-1.5 rounded-lg font-bold text-[11px] transition-all flex items-center justify-center gap-1 ${
                            orderType === mode.id
                              ? 'bg-brand-500 text-white shadow-xs'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <span>{mode.label}</span>
                        </button>
                      ))}
                    </div>

                    {orderType === 'dine_in' && settings?.enableDineIn !== false ? (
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
                    ) : orderType === 'delivery' && settings?.enableDelivery !== false ? (
                      <p className="text-[11px] text-gray-500 pt-1 text-center font-medium">
                        Home / office delivery (enter address at checkout)
                      </p>
                    ) : (
                      <p className="text-[11px] text-gray-500 pt-1 text-center font-medium">
                        Self-pickup at counter (no table number needed)
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* 3. Navigation Links */}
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
                  to="/orders"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all min-h-[46px] ${
                    location.pathname === '/orders'
                      ? 'bg-brand-50 text-brand-600 font-black'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 shrink-0 text-brand-500" />
                    <span>Order Track & History</span>
                  </div>
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-extrabold border border-emerald-200">
                    Live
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

            {/* Bottom: Profile & Admin Portal */}
            <div className="pt-3.5 border-t border-gray-100 mt-4 space-y-2.5">
              {/* Profile Card (Down) */}
              {currentUser ? (
                <div className="p-3 bg-gradient-to-br from-brand-50/70 to-amber-50/40 rounded-2xl border border-brand-100/80 flex items-center justify-between gap-2 shadow-2xs">
                  <button
                    type="button"
                    onClick={openCustomerDetailsModal}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                  >
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt="profile"
                        className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-brand-500 text-white font-extrabold flex items-center justify-center text-xs shadow-xs shrink-0">
                        {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : <Phone className="w-4 h-4" />}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-black text-xs text-gray-900 truncate">
                        {currentUser.displayName || currentUser.phoneNumber || currentUser.email}
                      </p>
                      <p className="text-[10px] text-gray-500 truncate">
                        {currentUser.displayName
                          ? currentUser.phoneNumber || currentUser.email
                          : currentUser.phoneNumber
                          ? 'Verified Mobile'
                          : 'Signed In'}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={openCustomerDetailsModal}
                      className="p-2 text-brand-600 hover:bg-brand-100/70 rounded-xl transition-colors"
                      title="Edit Customer Details"
                      aria-label="Edit Customer Details"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={logout}
                      className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Sign Out"
                      aria-label="Sign Out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-md shadow-brand-500/25 active:scale-98 transition-all flex items-center justify-center gap-1.5"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </button>
              )}

              {/* Staff & Admin Portal (Admin After Profile) */}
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

      {/* Customer Details Modal */}
      {detailsModalOpen && currentUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-950/60 backdrop-blur-xs"
            onClick={() => setDetailsModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border border-gray-100 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-base text-gray-900 truncate">Customer Details</h3>
                  <p className="text-[11px] font-medium text-gray-500">Update your saved contact & delivery info</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsModalOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerDetails} className="space-y-4">
              {settings?.showCustomerName !== false && (
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-brand-500" />
                    <span>
                      Customer Name ({settings?.requireCustomerName ? 'Required' : 'Optional'})
                    </span>
                  </label>
                  <input
                    type="text"
                    value={detailName}
                    onChange={(e) => setDetailName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-400 focus:ring-4 focus:ring-brand-50 outline-none text-base sm:text-xs font-bold text-gray-900"
                  />
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-500" />
                  <span>
                    Mobile Number ({settings?.requireCustomerPhone !== false ? 'Mandatory' : 'Optional'})
                  </span>
                </label>
                <input
                  type="tel"
                  value={detailPhone}
                  onChange={(e) => setDetailPhone(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-400 focus:ring-4 focus:ring-brand-50 outline-none text-base sm:text-xs font-bold text-gray-900"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-500" />
                  <span>Saved Delivery Address (Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={detailAddress}
                  onChange={(e) => setDetailAddress(e.target.value)}
                  placeholder="House/Flat No, Street, Landmark..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-brand-400 focus:ring-4 focus:ring-brand-50 outline-none text-base sm:text-xs font-bold text-gray-900 resize-none"
                />
              </div>

              {detailsError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {detailsError}
                </p>
              )}

              {detailsSaved && (
                <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Customer details saved</span>
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDetailsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-black shadow-md shadow-brand-500/20 active:scale-95 transition-all"
                >
                  Save Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
