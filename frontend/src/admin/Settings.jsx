import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  QrCode,
  Phone,
  Store,
  Check,
  Download,
  Upload,
  Image as ImageIcon,
  Trash2,
  Sparkles,
  Receipt,
  UtensilsCrossed,
  Eye,
  RefreshCw,
  Globe,
  Database,
  ShoppingBag,
  ShieldCheck,
  Utensils,
  Users,
  MapPin
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

export default function Settings() {
  const { settings: globalSettings, updateSettings } = useSettings();
  
  const [formData, setFormData] = useState({
    shopName: 'Gourmet Feast',
    restaurantName: 'Gourmet Feast',
    logo: '',
    heroBannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80',
    tagline: 'Digital QR & WhatsApp Ordering',
    whatsappNumber: '919498501925',
    currencySymbol: '₹',
    taxRate: 5,
    serviceCharge: 20,
    tableCount: 20,
    address: '124 Park Avenue, Food Street, City Center',
    openingHours: '11:00 AM - 11:30 PM',
    upiId: 'gourmetfeast@upi',
    googleMapsApiKey: '',
    enableTakeaway: true,
    enableDineIn: true,
    enableDelivery: true,
    otpAuthEnabled: true,
    requireLoginOnStart: true,
    showCustomerName: true,
    requireCustomerName: false,
    requireCustomerPhone: true,
    requireDeliveryAddress: true
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [selectedTableQR, setSelectedTableQR] = useState('1');
  const [logoInputMode, setLogoInputMode] = useState('upload'); // 'upload' | 'url'
  const [clearingMock, setClearingMock] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const fileInputRef = useRef(null);
  const isDirtyRef = useRef(false);

  const handleClearMockData = () => {
    if (window.confirm('Are you sure you want to purge all mock sample dishes (m1-m8), test orders, and local cache? Your real saved settings will be preserved.')) {
      setClearingMock(true);
      api.clearMockData();
      setTimeout(() => {
        setClearingMock(false);
        setClearedNotice(true);
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      }, 400);
    }
  };

  // Sync initial form data from globalSettings (skip overwriting while admin has unsaved edits)
  useEffect(() => {
    if (globalSettings && !isDirtyRef.current) {
      const canonicalName = globalSettings.shopName || globalSettings.restaurantName || 'Gourmet Feast';
      setFormData({
        ...globalSettings,
        shopName: canonicalName,
        restaurantName: canonicalName,
        logo: globalSettings.logo || '',
        googleMapsApiKey: globalSettings.googleMapsApiKey || '',
        heroBannerImage: globalSettings.heroBannerImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80',
        enableTakeaway: globalSettings.enableTakeaway !== false,
        enableDineIn: globalSettings.enableDineIn !== false,
        enableDelivery: globalSettings.enableDelivery !== false,
        otpAuthEnabled: globalSettings.otpAuthEnabled !== false,
        requireLoginOnStart: globalSettings.requireLoginOnStart !== false,
        showCustomerName: globalSettings.showCustomerName !== false,
        requireCustomerName: Boolean(globalSettings.requireCustomerName),
        requireCustomerPhone: globalSettings.requireCustomerPhone !== false,
        requireDeliveryAddress: globalSettings.requireDeliveryAddress !== false
      });
    }
  }, [globalSettings]);

  // Immediately toggle & persist boolean settings so customer view updates right away
  const handleToggleSetting = async (field) => {
    const currentVal =
      field === 'requireCustomerName' ? Boolean(formData[field]) : formData[field] !== false;
    const nextVal = !currentVal;
    const updatedForm = { ...formData, [field]: nextVal };
    setFormData(updatedForm);
    try {
      const canonicalName = (updatedForm.shopName || updatedForm.restaurantName || 'Gourmet Feast').trim();
      await updateSettings({
        ...updatedForm,
        shopName: canonicalName,
        restaurantName: canonicalName
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      alert('Failed to update setting. Please try again.');
    }
  };

  // Handle image file upload (convert to Base64 data URL)
  const handleLogoFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, SVG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image file size is too large. Please select an image under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target.result;
      setFormData((prev) => ({
        ...prev,
        logo: base64Url
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = async () => {
    setFormData((prev) => ({
      ...prev,
      logo: ''
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    // Immediately persist removal across all screens & database
    try {
      const canonicalName = formData.shopName.trim() || formData.restaurantName.trim() || 'Gourmet Feast';
      await updateSettings({
        ...formData,
        shopName: canonicalName,
        restaurantName: canonicalName,
        logo: ''
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (_) {}
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const canonicalName = formData.shopName.trim() || formData.restaurantName.trim() || 'Gourmet Feast';
      const payload = {
        ...formData,
        shopName: canonicalName,
        restaurantName: canonicalName,
        logo: (formData.logo || '').trim(),
        googleMapsApiKey: (formData.googleMapsApiKey || '').trim()
      };
      await updateSettings(payload);
      isDirtyRef.current = false;
      setHasUnsavedChanges(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      alert('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getTableQrUrl = (tbl) => {
    const baseUrl = window.location.origin;
    const targetUrl = `${baseUrl}/?table=${tbl}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(targetUrl)}`;
  };

  const activeShopName = formData.shopName || formData.restaurantName || 'Gourmet Feast';

  return (
    <div className="min-h-screen bg-gray-50/70 pb-24 lg:pl-64 overflow-x-clip">
      <AdminNavbar title="Settings & Shop Branding" badge="Brand Config" />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-6">
        
        {/* Success Toast Banner */}
        {savedSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-500 text-white text-xs sm:text-sm font-extrabold flex items-center justify-between shadow-lg shadow-emerald-500/25 animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-2.5">
              <Check className="w-5 h-5 bg-white/20 p-1 rounded-full text-white" />
              <span>Shop Name, Logo & Branding updated successfully across the entire app!</span>
            </div>
            <span className="text-[11px] font-bold bg-white/20 px-2.5 py-1 rounded-lg">
              Live & Synced
            </span>
          </div>
        )}

        <form
          onSubmit={handleSave}
          onChange={() => {
            isDirtyRef.current = true;
            if (!hasUnsavedChanges) setHasUnsavedChanges(true);
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Quick Top Save Bar for Easy Editing */}
          <div className="lg:col-span-12 bg-white rounded-2xl border border-gray-100 shadow-xs px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  hasUnsavedChanges ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                }`}
              />
              <span className="font-bold text-gray-800">
                {hasUnsavedChanges ? 'You have unsaved edits' : 'All settings synced'}
              </span>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-black shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
          
          {/* Left Column: Shop Name & Logo Configuration */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Card 1: Order Type Management */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-gray-100">
                <h2 className="font-black text-base text-gray-900 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-brand-600 shrink-0" />
                  <span>Order Type Management</span>
                </h2>
                <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                  Live Controls
                </span>
              </div>

              <p className="text-xs text-gray-500">
                Independently enable or disable order types. Only enabled options appear to customers (Takeaway is selected as default).
              </p>

              <div className="space-y-3">
                {/* Takeaway Toggle */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-gray-900">Takeaway</span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        Default
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">Self-pickup parcel orders at counter</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.enableTakeaway !== false}
                    onClick={() => handleToggleSetting('enableTakeaway')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.enableTakeaway !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {/* Dine-in Toggle */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm text-gray-900 block">Dine-in</span>
                    <p className="text-xs text-gray-500 mt-0.5">Table service ordering for seated guests</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.enableDineIn !== false}
                    onClick={() => handleToggleSetting('enableDineIn')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.enableDineIn !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {/* Delivery Toggle */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm text-gray-900 block">Delivery</span>
                    <p className="text-xs text-gray-500 mt-0.5">Home &amp; office doorstep delivery with address</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.enableDelivery !== false}
                    onClick={() => handleToggleSetting('enableDelivery')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.enableDelivery !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
              </div>
            </div>

            {/* Card 2: Dining Management */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-gray-100">
                <h2 className="font-black text-base text-gray-900 flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-brand-600 shrink-0" />
                  <span>Dining Management</span>
                </h2>
                <span
                  className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    formData.enableDineIn !== false
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {formData.enableDineIn !== false ? 'Dining Open' : 'Dining Closed'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                <div className="min-w-0 flex-1">
                  <span className="font-bold text-sm text-gray-900 block">
                    Enable Dine-in Availability
                  </span>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formData.enableDineIn !== false
                      ? 'Dine-in option and table selection are visible to customers.'
                      : 'Dine-in option is hidden from all customer ordering screens.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.enableDineIn !== false}
                  onClick={() => handleToggleSetting('enableDineIn')}
                  className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                    formData.enableDineIn !== false ? 'bg-emerald-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                >
                  <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                </button>
              </div>
            </div>

            {/* Card 3: Customer Details Settings */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-gray-100">
                <h2 className="font-black text-base text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-brand-600 shrink-0" />
                  <span>Customer Details Settings</span>
                </h2>
                <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                  Login &amp; Checkout
                </span>
              </div>

              <p className="text-xs text-gray-500">
                Control first-time mobile login, OTP verification, and which customer fields are visible or mandatory at checkout.
              </p>

              <div className="space-y-3">
                {/* First-Time Mobile Prompt */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm text-gray-900 block">
                      First-Time Mobile Login Prompt
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Ask customers for their mobile number when opening the app for the first time.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.requireLoginOnStart !== false}
                    onClick={() => handleToggleSetting('requireLoginOnStart')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.requireLoginOnStart !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {/* OTP Verification */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
                      <span className="font-bold text-sm text-gray-900">
                        Customer OTP Verification
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Verify customer mobile numbers using a 6-digit OTP code.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.otpAuthEnabled !== false}
                    onClick={() => handleToggleSetting('otpAuthEnabled')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.otpAuthEnabled !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {/* Show Name Field */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm text-gray-900 block">
                      Show Customer Name Field
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Display the customer name field on the checkout form.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.showCustomerName !== false}
                    onClick={() => handleToggleSetting('showCustomerName')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.showCustomerName !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {/* Make Name Mandatory */}
                {formData.showCustomerName !== false && (
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-sm text-gray-900 block">
                        Require Customer Name at Checkout
                      </span>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formData.requireCustomerName
                          ? 'Mandatory: Customers must enter their name to place an order.'
                          : 'Optional: Customers can place orders without entering a name.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(formData.requireCustomerName)}
                      onClick={() => handleToggleSetting('requireCustomerName')}
                      className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                        formData.requireCustomerName ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                      }`}
                    >
                      <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                    </button>
                  </div>
                )}

                {/* Make Mobile Number Mandatory */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm text-gray-900 block">
                      Require Mobile Number at Checkout
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Require a valid 10-digit mobile number before confirming orders.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.requireCustomerPhone !== false}
                    onClick={() => handleToggleSetting('requireCustomerPhone')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.requireCustomerPhone !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {/* Make Delivery Address Mandatory */}
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm text-gray-900 block">
                      Require Delivery Address (Delivery Orders)
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Make delivery address mandatory whenever Delivery order type is chosen.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.requireDeliveryAddress !== false}
                    onClick={() => handleToggleSetting('requireDeliveryAddress')}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors flex items-center cursor-pointer shrink-0 ${
                      formData.requireDeliveryAddress !== false ? 'bg-brand-500 justify-end' : 'bg-gray-300 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
              </div>
            </div>

            {/* Card 4: Shop Name & Logo Upload */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-gray-100">
                <h2 className="font-black text-base text-gray-900 flex items-center gap-2">
                  <Store className="w-5 h-5 text-brand-600 shrink-0" />
                  <span>Shop Name &amp; Brand Identity</span>
                </h2>
                <span className="text-xs font-bold text-gray-400">Updates Everywhere</span>
              </div>

              {/* Shop Name Input */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Shop / Restaurant Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.shopName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shopName: e.target.value,
                      restaurantName: e.target.value
                    })
                  }
                  placeholder="e.g. Gourmet Feast, Royal Dine, Pizza Hub..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                />
                <p className="text-xs text-gray-500 mt-1.5">
                  This shop name will appear on the top Navbar, Customer Invoices, Table QR Standees, and the Footer.
                </p>
              </div>

              {/* Tagline / Subtitle */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Tagline / Slogan
                </label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="e.g. Digital QR & WhatsApp Ordering"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                />
              </div>

              {/* Logo / Image Configuration */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="block text-xs font-bold text-gray-700">
                    Shop Logo / Image
                  </label>
                  
                  {/* Mode switch */}
                  <div className="flex bg-gray-100 p-0.5 rounded-lg text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setLogoInputMode('upload')}
                      className={`px-2.5 py-1 rounded-md transition-all ${
                        logoInputMode === 'upload' ? 'bg-white text-brand-600 shadow-2xs' : 'text-gray-500'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoInputMode('url')}
                      className={`px-2.5 py-1 rounded-md transition-all ${
                        logoInputMode === 'url' ? 'bg-white text-brand-600 shadow-2xs' : 'text-gray-500'
                      }`}
                    >
                      Image URL
                    </button>
                  </div>
                </div>

                {/* Logo Preview Box & Actions */}
                <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-200/80 flex flex-col sm:flex-row items-center gap-4">
                  {/* Preview avatar */}
                  <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-gray-300 bg-white flex items-center justify-center p-2 relative shrink-0 shadow-xs overflow-hidden">
                    {formData.logo ? (
                      <img
                        src={formData.logo}
                        alt="Shop Logo Preview"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 flex flex-col items-center justify-center text-white shadow-2xs">
                        <UtensilsCrossed className="w-6 h-6 mb-0.5" />
                        <span className="text-[8px] font-black uppercase tracking-wider">Default</span>
                      </div>
                    )}
                  </div>

                  {/* Upload / URL Input Area */}
                  <div className="flex-1 w-full space-y-2">
                    {/* Active Status Badge */}
                    <div>
                      {formData.logo ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-800 font-bold bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200">
                          Custom Image Logo Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-800 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" /> Default Brand Icon Active (No custom image)
                        </span>
                      )}
                    </div>

                    {logoInputMode === 'upload' ? (
                      <div>
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          onChange={handleLogoFileUpload}
                          className="hidden"
                          id="logo-upload-input"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            htmlFor="logo-upload-input"
                            className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-md shadow-brand-500/20 flex items-center gap-1.5 cursor-pointer active:scale-98 transition-all"
                          >
                            <Upload className="w-4 h-4" />
                            <span>Choose Logo Image</span>
                          </label>

                          {formData.logo ? (
                            <button
                              type="button"
                              onClick={handleRemoveLogo}
                              className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black border border-rose-200 flex items-center gap-1.5 transition-colors shadow-2xs"
                              title="Remove custom image and switch back to default icon"
                            >
                              <Trash2 className="w-4 h-4 text-rose-600" />
                              <span>Remove Logo</span>
                            </button>
                          ) : null}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1.5">
                          Supports PNG, JPG, SVG, WebP (max 5MB). Clicking "Remove Logo" instantly restores the default brand icon.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="relative">
                          <Globe className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="url"
                            value={formData.logo}
                            onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                            placeholder="https://example.com/logo.png"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                          />
                        </div>
                        {formData.logo ? (
                          <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="mt-1.5 inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-bold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove Logo & Revert to Default</span>
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Shop Hero Background Image Setting */}
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-0.5">
                      Shop Hero Background Image
                    </label>
                    <p className="text-xs text-gray-500">
                      The large ambient restaurant background displayed on the customer home hero section.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-start">
                  {formData.heroBannerImage ? (
                    <div className="relative w-full sm:w-48 h-24 rounded-2xl overflow-hidden border border-gray-200 bg-gray-900 shrink-0 shadow-xs">
                      <img
                        src={formData.heroBannerImage}
                        alt="Hero Banner Preview"
                        className="w-full h-full object-cover filter brightness-75"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="absolute bottom-1.5 left-2 text-[9px] font-bold text-white bg-black/60 px-2 py-0.5 rounded">
                        Live Preview
                      </span>
                    </div>
                  ) : null}

                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={formData.heroBannerImage}
                      onChange={(e) => setFormData({ ...formData, heroBannerImage: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono min-h-[44px]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            heroBannerImage:
                              'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80'
                          })
                        }
                        className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline"
                      >
                        Reset to Default Ambience Photo
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Card 5: Contact, Address & WhatsApp Ordering */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-4">
              <h2 className="font-black text-base text-gray-900 flex items-center gap-2 pb-3 border-b border-gray-100">
                <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Order Dispatch &amp; Location</span>
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  WhatsApp Order Receiving Number (with country code)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.whatsappNumber}
                    onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                    placeholder="919498501925"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Kitchen order notifications and bills are sent to this WhatsApp number.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Shop / Restaurant Address
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="124 Park Avenue, Food Street, City Center"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                />
              </div>

              <div>
                <label className="flex items-center justify-between flex-wrap gap-2 text-xs font-bold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                    <span>Google Maps API Key (Optional)</span>
                  </span>
                  <a
                    href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-brand-600 hover:underline"
                  >
                    Get Demo Key
                  </a>
                </label>
                <input
                  type="text"
                  value={formData.googleMapsApiKey || ''}
                  onChange={(e) => setFormData({ ...formData, googleMapsApiKey: e.target.value })}
                  placeholder="Paste Google Maps API Key for embedded live order map"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-mono text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enables the embedded Google Map in Live Order Tracking without editing code files.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Opening Hours</label>
                  <input
                    type="text"
                    value={formData.openingHours}
                    onChange={(e) => setFormData({ ...formData, openingHours: e.target.value })}
                    placeholder="11:00 AM - 11:30 PM"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">UPI ID for Payments</label>
                  <input
                    type="text"
                    value={formData.upiId || ''}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                    placeholder="shopname@upi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-mono text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Currency</label>
                  <input
                    type="text"
                    value={formData.currencySymbol}
                    onChange={(e) => setFormData({ ...formData, currencySymbol: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-bold text-center text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">GST Tax (%)</label>
                  <input
                    type="number"
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-bold text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Tables</label>
                  <input
                    type="number"
                    value={formData.tableCount}
                    onChange={(e) => setFormData({ ...formData, tableCount: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-bold text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>
              </div>

            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full py-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-black text-sm shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 active:scale-98 transition-all min-h-[52px] disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Saving Changes Everywhere...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Save Shop Name, Logo & All Settings</span>
                </>
              )}
            </button>

          </div>

          {/* Right Column: Table QR Standee Generator */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Table QR Standee Generator */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-4">
              <div>
                <h2 className="font-black text-base text-gray-900 mb-1 flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-brand-600 shrink-0" />
                  <span>Table QR Standee</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Customers scan this standee to open {activeShopName} menu directly.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Select Table Number</label>
                <select
                  value={selectedTableQR}
                  onChange={(e) => setSelectedTableQR(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-bold text-gray-800 min-h-[44px]"
                >
                  {Array.from({ length: formData.tableCount || 20 }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>Table #{num}</option>
                  ))}
                </select>
              </div>

              {/* QR Preview Standee */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-brand-200 rounded-2xl p-4 text-center space-y-2">
                {formData.logo ? (
                  <img
                    src={formData.logo}
                    alt="Logo"
                    className="w-10 h-10 object-contain mx-auto rounded-md"
                  />
                ) : (
                  <UtensilsCrossed className="w-6 h-6 text-brand-600 mx-auto" />
                )}

                <span className="text-[11px] uppercase font-black text-brand-600 tracking-wider block">
                  {activeShopName}
                </span>
                <h3 className="text-base font-black text-gray-900">Table #{selectedTableQR}</h3>

                <div className="p-2.5 bg-white rounded-xl shadow-xs inline-block mx-auto border border-gray-200">
                  <img
                    src={getTableQrUrl(selectedTableQR)}
                    alt={`Table ${selectedTableQR} QR Code`}
                    className="w-32 h-32 object-contain mx-auto"
                  />
                </div>

                <p className="text-[10px] text-gray-500 font-medium">
                  Scan to View Menu & Place Order
                </p>
              </div>

              <a
                href={getTableQrUrl(selectedTableQR)}
                target="_blank"
                rel="noreferrer"
                download={`Table-${selectedTableQR}-QR.png`}
                className="w-full py-3 px-4 rounded-xl border border-brand-500 text-brand-600 font-extrabold text-xs hover:bg-brand-50 flex items-center justify-center gap-1.5 min-h-[44px] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Open / Download Standee</span>
              </a>
            </div>

            {/* Clean Slate & Mock Data Purge */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-3">
              <div>
                <h2 className="font-black text-base text-gray-900 mb-1 flex items-center gap-2">
                  <Database className="w-5 h-5 text-rose-500 shrink-0" />
                  <span>Clean Slate &amp; Cache Reset</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Purge legacy mock dishes (m1-m8), demo orders, and reset local storage for a fresh live menu.
                </p>
              </div>

              {clearedNotice ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Mock data purged successfully! Refreshing...</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleClearMockData}
                  disabled={clearingMock}
                  className="w-full py-3 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-xs flex items-center justify-center gap-2 transition-colors active:scale-98 min-h-[44px]"
                >
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  <span>{clearingMock ? 'Purging Cache...' : 'Purge All Mock Data & Reset Local Cache'}</span>
                </button>
              )}
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
