import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowLeft,
  Phone,
  User,
  Check,
  Receipt,
  UtensilsCrossed,
  Printer,
  MessageCircle,
  MapPin
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { api } from '../services/api';
import { printCustomerBill } from '../utils/billPrinter';
import LiveOrderTracker from '../components/LiveOrderTracker';

export default function Checkout() {
  const {
    cart,
    subTotal,
    tableNumber,
    orderType,
    setOrderType,
    customerAddress,
    setCustomerAddress,
    specialInstructions,
    clearCart
  } = useCart();
  const { currentUser, setAuthModalOpen, updateCustomerProfile } = useAuth();
  const navigate = useNavigate();

  // Step 1 & 3: Customer Details (auto-fill phone only; never auto-save a fake name)
  const [customerName, setCustomerName] = useState(currentUser?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phoneNumber || '');
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [validationError, setValidationError] = useState('');
  const { settings } = useSettings();

  const enabledOrderModes = [
    settings?.enableTakeaway !== false && { id: 'takeaway', label: 'Takeaway' },
    settings?.enableDineIn !== false && { id: 'dine_in', label: 'Dine-In' },
    settings?.enableDelivery !== false && { id: 'delivery', label: 'Delivery' }
  ].filter(Boolean);

  // Auto-fill verified mobile number if user signs in while on page (do NOT invent a name)
  useEffect(() => {
    if (currentUser) {
      if (!customerName && currentUser.displayName) {
        setCustomerName(currentUser.displayName);
      }
      if (!customerPhone && currentUser.phoneNumber) {
        setCustomerPhone(currentUser.phoneNumber);
      }
      if (!customerAddress && currentUser.address) {
        setCustomerAddress(currentUser.address);
      }
    }
  }, [currentUser]);

  const taxAmount = (subTotal * 5) / 100;
  const serviceCharge = orderType === 'takeaway' || orderType === 'delivery' ? 25 : 0;
  const grandTotal = subTotal + taxAmount + serviceCharge;

  // Step 4, 5, 6: Confirm Order & Background Automatic Bill Generation
  const handleConfirmOrder = async () => {
    setValidationError('');

    if (cart.length === 0) {
      navigate('/menu');
      return;
    }

    if (enabledOrderModes.length === 0) {
      setValidationError('Ordering is currently disabled by the restaurant.');
      return;
    }

    const showName = settings?.showCustomerName !== false;
    const isNameRequired = showName && Boolean(settings?.requireCustomerName);
    const isPhoneRequired = settings?.requireCustomerPhone !== false;
    const isAddressRequired = orderType === 'delivery' && settings?.requireDeliveryAddress !== false;

    if (isNameRequired && !customerName.trim()) {
      setValidationError('Please enter your name.');
      return;
    }

    if (isPhoneRequired && (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10)) {
      setValidationError('Please enter a valid 10-digit WhatsApp/mobile number.');
      return;
    }

    if (isAddressRequired && !customerAddress.trim()) {
      setValidationError('Please enter your delivery address.');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderDate = new Date();
      const formattedDateTime = orderDate.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      const orderPayload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        tableNumber:
          orderType === 'dine_in'
            ? tableNumber
            : orderType === 'delivery'
            ? 'Delivery'
            : 'Takeaway',
        orderType,
        items: cart,
        specialInstructions,
        subTotal,
        taxAmount,
        serviceCharge,
        grandTotal,
        whatsappOptIn,
        whatsappDelivered: true,
        orderDateTime: formattedDateTime,
        paymentMethod: 'Counter / Automated',
        paymentStatus: 'pending'
      };

      // 1. Automatically save order in Backend & Firestore
      const created = await api.createOrder(orderPayload);

      // Update customer profile with their entered name so next screen/visit displays their name
      if (customerName.trim() && updateCustomerProfile) {
        await updateCustomerProfile({
          displayName: customerName.trim(),
          phoneNumber: customerPhone.trim()
        });
      }

      // 2. Automatically generate bill & deliver to WhatsApp in the background
      // (No manual download or manual WhatsApp opening required)
      const settings = await api.getSettings();
      const invoiceData = {
        restaurantName: settings?.shopName || settings?.restaurantName || 'Gourmet Feast',
        logo: settings?.logo || '',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        orderType,
        tableNumber: orderPayload.tableNumber,
        orderId: created.orderId || created.id,
        items: cart,
        subTotal,
        taxAmount,
        serviceCharge,
        grandTotal,
        orderDateTime: formattedDateTime,
        currency: settings?.currencySymbol || '₹'
      };

      await api.sendWhatsAppBill(invoiceData);

      // Save generated invoice with order for immediate confirmation display
      const finalOrder = {
        ...created,
        invoice: invoiceData
      };
      setCompletedOrder(finalOrder);
      try {
        sessionStorage.setItem('guest_recent_order', JSON.stringify(finalOrder));
      } catch (_) {}

      // Celebrate order confirmation
      try {
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      } catch (_) {}

      clearCart();
    } catch (err) {
      console.error('Order confirmation error:', err);
      setValidationError('Could not complete order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 7: Order Success Screen
  if (completedOrder) {
    const inv = completedOrder.invoice || completedOrder;

    return (
      <div className="fixed inset-0 z-[100] bg-gradient-to-b from-emerald-50/50 via-white to-gray-50/60 overflow-y-auto py-8 sm:py-12 px-3 sm:px-6">
        <div className="max-w-lg mx-auto bg-white rounded-3xl p-5 sm:p-8 border border-emerald-100 shadow-xl text-center space-y-6">
          
          {/* Success Animated Badge */}
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-500/20">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          {/* Success Message */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block">
              Order Confirmed & Sent to Kitchen
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
              Your order has been confirmed!
            </h1>
            <p className="text-sm font-bold text-emerald-700 flex items-center justify-center gap-1.5 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Your bill has been sent to WhatsApp.
            </p>
          </div>

          {/* Automatic Background WhatsApp Delivery Pill */}
          <div className="p-3 bg-emerald-50/90 rounded-2xl border border-emerald-200 text-xs text-left flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Phone className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <p className="font-extrabold text-emerald-950">WhatsApp Bill Delivered Automatically</p>
              <p className="text-emerald-800 text-[11px]">
                Invoice dispatched in background to <b>{inv.customerPhone?.startsWith('+') ? inv.customerPhone : `+${inv.customerPhone}`}</b>. No manual steps needed.
              </p>
            </div>
          </div>

          {/* Live Order Tracker: Stages & Visual Restaurant Map */}
          <LiveOrderTracker
            order={completedOrder}
            tableNumber={completedOrder.tableNumber}
            orderType={completedOrder.orderType}
            onOrderCompleted={(updated) =>
              setCompletedOrder((prev) => (prev ? { ...prev, status: updated?.status || 'completed' } : prev))
            }
          />

          {/* Generated Official Invoice Receipt */}
          {/* Generated Official Invoice Receipt with Modern POS Format & Icons */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 text-left space-y-4 border border-gray-200/90 shadow-sm">
            
            {/* Invoice Header */}
            <div className="border-b-2 border-dashed border-gray-200 pb-3.5 text-center space-y-1">
              {(inv.logo || settings?.logo) ? (
                <img
                  src={inv.logo || settings?.logo}
                  alt="Shop Logo"
                  className="w-12 h-12 object-contain mx-auto mb-1.5 rounded-xl bg-white p-1 border border-gray-100 shadow-2xs"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 to-amber-500 text-white flex items-center justify-center mx-auto mb-1.5 shadow-xs">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
              )}
              
              <h3 className="font-black text-base sm:text-lg text-gray-900 tracking-tight leading-tight uppercase">
                {inv.restaurantName || settings?.shopName || settings?.restaurantName || 'Gourmet Feast'}
              </h3>
              <p className="text-[11px] text-gray-500 font-medium">
                {settings?.tagline || 'Digital QR & WhatsApp Ordering'}
              </p>
              <p className="text-[10px] text-gray-400">
                {settings?.address || '124 Park Avenue, Food Street'}
              </p>

              <div className="pt-2">
                <span className="inline-block px-3 py-1 rounded-full bg-gray-900 text-white text-[10px] font-black uppercase tracking-wider">
                  TAX INVOICE / CASH BILL
                </span>
              </div>
            </div>

            {/* Order & Customer Meta Cards */}
            <div className="bg-gray-50/80 rounded-2xl p-3.5 border border-gray-200/70 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                <span className="font-mono text-[11px] text-gray-500">
                  Bill No: <b className="text-gray-900 text-xs">#{completedOrder.orderId || completedOrder.id}</b>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-brand-50 text-brand-700 border border-brand-200">
                  {completedOrder.orderType === 'dine_in'
                    ? `Table #${completedOrder.tableNumber}`
                    : completedOrder.orderType === 'delivery'
                    ? 'Delivery'
                    : 'Takeaway'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-gray-600">
                {inv.customerName ? (
                  <div>
                    <span className="text-gray-400">Customer: </span>
                    <span className="font-bold text-gray-900">{inv.customerName}</span>
                  </div>
                ) : null}
                <div>
                  <span className="text-gray-400">Mobile: </span>
                  <span className="font-bold text-gray-900">{inv.customerPhone?.startsWith('+') ? inv.customerPhone : `+${inv.customerPhone}`}</span>
                </div>
                {(completedOrder.customerAddress || inv.customerAddress) && (
                  <div className="sm:col-span-2 text-[11px] text-gray-700 pt-0.5">
                    <span className="text-gray-400">Address: </span>
                    <span className="font-bold text-gray-900">
                      {completedOrder.customerAddress || inv.customerAddress}
                    </span>
                  </div>
                )}
                <div className="sm:col-span-2 text-[10px] text-gray-400 pt-0.5">
                  <span>Ordered: </span>
                  <span className="font-mono text-gray-600">{inv.orderDateTime || 'Just now'}</span>
                </div>
              </div>
            </div>

            {/* Food Items List */}
            <div className="space-y-2 pt-1">
              <div className="flex justify-between text-[11px] font-black uppercase tracking-wider text-gray-400 border-b border-gray-200/60 pb-1.5">
                <span>Item Description</span>
                <span>Amount</span>
              </div>

              <div className="space-y-2">
                {completedOrder.items?.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-start text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-gray-900 font-bold">
                        <span
                          className={`w-2.5 h-2.5 rounded-xs border flex items-center justify-center shrink-0 ${
                            it.isVeg !== false ? 'border-emerald-600' : 'border-rose-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              it.isVeg !== false ? 'bg-emerald-600' : 'bg-rose-600'
                            }`}
                          />
                        </span>
                        <span>{it.name}</span>
                      </div>
                      <div className="text-[11px] text-gray-400 font-mono pl-4">
                        <b className="text-brand-600">{it.quantity}</b> × ₹{Number(it.price).toFixed(0)}
                      </div>
                    </div>
                    <span className="font-black text-gray-900 font-mono text-xs pt-0.5">
                      ₹{(it.price * it.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="border-t-2 border-dashed border-gray-200 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Item Subtotal</span>
                <span className="font-mono">₹{Number(completedOrder.subTotal).toFixed(2)}</span>
              </div>
              {Number(completedOrder.taxAmount) > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>GST / Tax (5%)</span>
                  <span className="font-mono">₹{Number(completedOrder.taxAmount).toFixed(2)}</span>
                </div>
              )}
              {Number(completedOrder.serviceCharge) > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>Packaging & Charges</span>
                  <span className="font-mono">₹{Number(completedOrder.serviceCharge).toFixed(2)}</span>
                </div>
              )}
              
              {/* Grand Total Box */}
              <div className="flex justify-between items-center bg-gray-900 text-white p-3 rounded-2xl mt-2 font-mono">
                <span className="text-xs font-bold uppercase tracking-wider">Net Amount Payable</span>
                <span className="text-base sm:text-lg font-black text-amber-400">
                  ₹{Number(completedOrder.grandTotal).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Verification Stamp */}
            <div className="text-center py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Verified Official Digital Tax Invoice</span>
            </div>
          </div>

          {/* Instant Bill Generation Action: Print PDF */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => printCustomerBill(completedOrder, settings)}
              className="w-full py-3.5 px-4 rounded-xl bg-gray-900 hover:bg-black text-white font-black text-xs shadow-md flex items-center justify-center gap-2 transition-all active:scale-98 min-h-[46px]"
            >
              <Printer className="w-4 h-4 text-brand-400" />
              <span>Print / Download Bill Receipt (PDF)</span>
            </button>
          </div>

          {/* Action Navigation: Order More Dishes */}
          <div className="pt-1">
            <button
              onClick={() => navigate('/menu')}
              className="w-full py-3.5 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black text-xs shadow-md shadow-brand-500/25 transition-all active:scale-98 min-h-[46px]"
            >
              Order More Dishes
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Checkout Main Screen
  return (
    <div className="min-h-screen bg-gray-50/60 pb-24 pt-4 sm:pt-8">
      <div className="max-w-2xl mx-auto px-3 sm:px-6">
        
        {/* Navigation back */}
        <button
          onClick={() => navigate('/cart')}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-brand-600 mb-4 transition-colors min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cart</span>
        </button>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-xs space-y-6">
          
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900">Proceed to Checkout</h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {orderType === 'dine_in'
                  ? `Dine-In • Table #${tableNumber}`
                  : orderType === 'delivery'
                  ? 'Home / Office Delivery'
                  : 'Takeaway Pickup'}{' '}
                • {cart.length} item{cart.length > 1 ? 's' : ''}
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
          </div>

          {/* Step 1: Customer Sign In Status */}
            {currentUser ? (
            <div className="p-3 bg-brand-50/60 border border-brand-200/80 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-extrabold text-gray-900 block">
                    Signed in as {currentUser.displayName || currentUser.phoneNumber || currentUser.email}
                  </span>
                  <span className="text-[10px] text-brand-700 font-semibold">
                    ✓ Mobile number auto-filled.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>Already verified your mobile number?</span>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline"
              >
                Verify Mobile
              </button>
            </div>
          )}

          {/* Step 3: Name (Optional), Mobile Number (Mandatory), Delivery Address (Mandatory for delivery) */}
          <div className="space-y-3 pt-1">
            <h3 className="font-extrabold text-xs sm:text-sm text-gray-900">
              Customer Details
            </h3>
            
            <div className="space-y-3">
              {/* Customer Name (Controlled by Admin Customer Details Settings) */}
              {settings?.showCustomerName !== false && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Customer Name{' '}
                    {settings?.requireCustomerName ? (
                      <span className="text-rose-500">*</span>
                    ) : (
                      <span className="text-gray-400 font-normal">(Optional)</span>
                    )}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required={Boolean(settings?.requireCustomerName)}
                      placeholder={
                        settings?.requireCustomerName
                          ? 'Enter your name'
                          : 'Enter your name (optional)'
                      }
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
                    />
                  </div>
                </div>
              )}

              {/* WhatsApp / Mobile Number */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Mobile / WhatsApp Number{' '}
                  {settings?.requireCustomerPhone !== false ? (
                    <span className="text-rose-500">*</span>
                  ) : (
                    <span className="text-gray-400 font-normal">(Optional)</span>
                  )}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required={settings?.requireCustomerPhone !== false}
                    placeholder="e.g. 9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
                  />
                </div>
              </div>

              {/* Order Mode Quick Switcher (Only Admin-Enabled Order Types) */}
              {enabledOrderModes.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Order Type
                  </label>
                  <div
                    className={`grid gap-2 ${
                      enabledOrderModes.length === 1
                        ? 'grid-cols-1'
                        : enabledOrderModes.length === 2
                        ? 'grid-cols-2'
                        : 'grid-cols-1 xs:grid-cols-3'
                    }`}
                  >
                    {enabledOrderModes.map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setOrderType(mode.id)}
                        className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all min-h-[40px] ${
                          orderType === mode.id
                            ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-2xs'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Delivery Address (Controlled by Admin Customer Details Settings) */}
              {orderType === 'delivery' && settings?.enableDelivery !== false && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Delivery Address{' '}
                    {settings?.requireDeliveryAddress !== false ? (
                      <span className="text-rose-500">*</span>
                    ) : (
                      <span className="text-gray-400 font-normal">(Optional)</span>
                    )}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <textarea
                      rows="2"
                      required={settings?.requireDeliveryAddress !== false}
                      placeholder="Flat / House No., Building, Street, Landmark, Pincode..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                </div>
              )}

              {/* Required Customer Opt-in Checkbox for WhatsApp Bill */}
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={whatsappOptIn}
                  onChange={(e) => setWhatsappOptIn(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="text-xs text-gray-600 leading-snug">
                  I agree to receive the automated digital bill and order status on WhatsApp.
                </span>
              </label>
            </div>
          </div>

          {/* Validation Error Message */}
          {validationError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-bold">
              {validationError}
            </div>
          )}

          {/* Step 4: Complete Order Summary (Dishes, Quantities, Prices, Total) */}
          <div className="space-y-3 pt-2">
            <h3 className="font-extrabold text-xs sm:text-sm text-gray-900 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-bold text-gray-400">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
              </span>
            </h3>

            <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100 divide-y divide-gray-100 text-xs">
              {/* Itemized List */}
              <div className="space-y-2 pb-3">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 font-bold text-gray-900">
                        <span className="text-brand-600">{item.quantity}x</span>
                        <span>{item.name}</span>
                      </div>
                      <span className="text-[10px] text-gray-400">
                        ₹{item.price} each
                      </span>
                      {item.notes && (
                        <p className="text-[10px] text-gray-500 italic mt-0.5">
                          ↳ Note: {item.notes}
                        </p>
                      )}
                    </div>
                    <span className="font-black text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Subtotal & Charges */}
              <div className="pt-3 space-y-1.5 text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-gray-800">₹{subTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST / Tax (5%)</span>
                  <span>₹{taxAmount.toFixed(2)}</span>
                </div>
                {serviceCharge > 0 && (
                  <div className="flex justify-between">
                    <span>{orderType === 'delivery' ? 'Packaging & Delivery Charge' : 'Packaging Charge'}</span>
                    <span>₹{serviceCharge.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-sm sm:text-base text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total Amount</span>
                  <span className="text-brand-600">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 & 5 Button: Confirm Order */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleConfirmOrder}
              disabled={isSubmitting || cart.length === 0}
              className="w-full py-4 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-black text-sm sm:text-base shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 active:scale-98 transition-all min-h-[56px] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating Bill & Confirming...</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>Confirm Order • ₹{grandTotal.toFixed(2)}</span>
                </>
              )}
            </button>
            <p className="text-center text-[10px] text-gray-400 mt-2">
              Bill will be generated automatically and delivered to your WhatsApp number.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
