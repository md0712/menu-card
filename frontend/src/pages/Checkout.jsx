import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, CheckCircle2, CreditCard, Wallet, Banknote, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { generateWhatsAppMessage, getWhatsAppUrl } from '../services/whatsapp';

export default function Checkout() {
  const { cart, subTotal, tableNumber, orderType, specialInstructions, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Counter');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  const taxAmount = (subTotal * 5) / 100;
  const serviceCharge = orderType === 'takeaway' ? 25 : 0;
  const grandTotal = subTotal + taxAmount + serviceCharge;

  const handlePlaceOrder = async (sendViaWhatsApp = true) => {
    if (cart.length === 0) {
      navigate('/menu');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        customerName: customerName.trim() || 'Guest Diner',
        customerPhone: customerPhone.trim(),
        tableNumber: orderType === 'dine_in' ? tableNumber : 'Takeaway',
        orderType,
        items: cart,
        specialInstructions: specialInstructions + (customerAddress ? ` | Address: ${customerAddress}` : ''),
        subTotal,
        taxAmount,
        serviceCharge,
        grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'Counter' ? 'unpaid' : 'paid'
      };

      // 1. Automatically save order in Backend & MongoDB
      const created = await api.createOrder(orderPayload);
      setCompletedOrder(created);

      // Celebration
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (_) {}

      // 2. Generate formatted WhatsApp message and open restaurant WhatsApp
      if (sendViaWhatsApp) {
        const settings = await api.getSettings();
        const msg = generateWhatsAppMessage({
          orderId: created.orderId || created.id,
          customerName: customerName.trim() || 'Guest Diner',
          customerPhone: customerPhone.trim(),
          tableNumber,
          orderType,
          items: cart,
          specialInstructions: specialInstructions + (customerAddress ? `\n*Delivery Address:* ${customerAddress}` : ''),
          subTotal,
          taxAmount,
          serviceCharge,
          grandTotal,
          paymentMethod
        });

        const waUrl = getWhatsAppUrl(settings.whatsappNumber, msg);
        window.open(waUrl, '_blank');
      }

      clearCart();
    } catch (err) {
      console.error('Order creation error:', err);
      alert('Order could not be saved. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Order Confirmed Screen
  if (completedOrder) {
    return (
      <div className="min-h-screen bg-gray-50/60 py-8 sm:py-16 px-3 sm:px-6">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-[10px] sm:text-xs uppercase font-black text-emerald-600 tracking-wider">Order Confirmed</span>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">Sent to Kitchen & Database</h2>
            <p className="text-xs text-gray-500 mt-1">
              Order ID: <span className="font-mono font-bold text-gray-800">#{completedOrder.orderId || completedOrder.id}</span>
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 text-left space-y-2 text-xs border border-gray-100">
            <div className="flex justify-between font-bold text-gray-800 pb-2 border-b border-gray-200">
              <span>{completedOrder.orderType === 'dine_in' ? `Table #${completedOrder.tableNumber}` : 'Takeaway Order'}</span>
              <span>Total: ₹{completedOrder.grandTotal}</span>
            </div>
            <div className="space-y-1 text-gray-600">
              {completedOrder.items?.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{it.quantity}x {it.name}</span>
                  <span className="font-semibold">₹{it.price * it.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-gray-500">
            Our kitchen team has started preparing your order. Your order ticket is stored safely in our live order system.
          </p>

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={() => navigate('/menu')}
              className="w-full py-3.5 px-4 rounded-xl bg-brand-500 text-white font-bold text-xs hover:bg-brand-600 shadow-md min-h-[48px]"
            >
              Order More Items
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 min-h-[44px]"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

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

        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900">Complete Your Order</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              {orderType === 'dine_in' ? `Serving at Table #${tableNumber}` : 'Takeaway Pickup'} • {cart.length} dishes
            </p>
          </div>

          {/* Contact Details Form - text-base inputs for zero iOS zoom */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-xs sm:text-sm text-gray-900">Customer Details</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Mobile Number (WhatsApp)</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
                />
              </div>
            </div>

            {orderType === 'takeaway' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Pickup / Address Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Pickup at 8:30 PM / Near Gate 2"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-gray-200 text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[44px]"
                />
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-2.5">
            <h3 className="font-extrabold text-xs sm:text-sm text-gray-900">Payment Preference</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('Counter')}
                className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all min-h-[52px] ${
                  paymentMethod === 'Counter'
                    ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500'
                    : 'border-gray-200'
                }`}
              >
                <Banknote className="w-5 h-5 text-brand-600 shrink-0" />
                <div>
                  <p className="font-bold text-xs text-gray-900">Pay at Counter</p>
                  <p className="text-[10px] text-gray-500">Cash / Card</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all min-h-[52px] ${
                  paymentMethod === 'UPI'
                    ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500'
                    : 'border-gray-200'
                }`}
              >
                <Wallet className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-xs text-gray-900">Instant UPI</p>
                  <p className="text-[10px] text-gray-500">GPay / PhonePe</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Card')}
                className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all min-h-[52px] ${
                  paymentMethod === 'Card'
                    ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500'
                    : 'border-gray-200'
                }`}
              >
                <CreditCard className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="font-bold text-xs text-gray-900">Card at Table</p>
                  <p className="text-[10px] text-gray-500">Swipe machine</p>
                </div>
              </button>
            </div>
          </div>

          {/* Summary Box */}
          <div className="bg-gray-50 p-4 rounded-2xl space-y-1.5 border border-gray-100 text-xs">
            <div className="flex justify-between text-gray-600">
              <span>Item Subtotal</span>
              <span className="font-bold text-gray-900">₹{subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Taxes & Charges</span>
              <span>₹{(taxAmount + serviceCharge).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-black text-sm text-gray-900 pt-2 border-t border-gray-200">
              <span>Payable Total</span>
              <span className="text-brand-600">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Action Buttons - Prominent Mobile WhatsApp Order Button */}
          <div className="space-y-2.5 pt-1">
            <button
              onClick={() => handlePlaceOrder(true)}
              disabled={isSubmitting}
              className="w-full py-4 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm sm:text-base shadow-xl shadow-emerald-600/25 flex items-center justify-center gap-2.5 active:scale-98 transition-all min-h-[56px] disabled:opacity-50"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{isSubmitting ? 'Placing Order...' : 'Order & Send via WhatsApp'}</span>
            </button>

            <button
              onClick={() => handlePlaceOrder(false)}
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-2xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs transition-colors min-h-[44px] disabled:opacity-50"
            >
              Submit Directly to Kitchen Without WhatsApp
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
