import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2, UtensilsCrossed, Table, FileText } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';

export default function Cart() {
  const {
    cart,
    totalItemsCount,
    subTotal,
    clearCart,
    tableNumber,
    setTableNumber,
    orderType,
    setOrderType,
    specialInstructions,
    setSpecialInstructions
  } = useCart();

  const navigate = useNavigate();

  const taxAmount = (subTotal * 5) / 100;
  const serviceCharge = orderType === 'takeaway' ? 25 : 0;
  const grandTotal = subTotal + taxAmount + serviceCharge;

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/60 pb-20 pt-12 px-3 sm:px-6">
        <div className="max-w-md mx-auto bg-white rounded-3xl p-6 sm:p-10 text-center border border-gray-100 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center mx-auto mb-3">
            <ShoppingBag className="w-8 h-8 stroke-1" />
          </div>
          <h2 className="text-xl font-black text-gray-900">Your Cart is Empty</h2>
          <p className="text-xs text-gray-500 mt-1 mb-5 leading-relaxed">
            You haven't added any dishes to your order yet. Take a look at our delicious menu!
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-brand-500/25 min-h-[48px]"
          >
            <span>Start Adding Dishes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/60 pb-24 pt-4 sm:pt-8">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl sm:text-3xl font-black text-gray-900">Order Cart & Bill</h1>
            <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">Review items before submitting to kitchen</p>
          </div>
          <button
            onClick={clearCart}
            className="text-xs font-bold text-rose-500 hover:bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5 min-h-[36px]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Clear</span>
          </button>
        </div>

        {/* Content Columns: Mobile stacked, Desktop 2-column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 mt-5 sm:mt-8">
          
          {/* Left: Cart Items & Cooking Instructions */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            
            {/* Dining Options Card */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs space-y-3">
              <h3 className="font-extrabold text-xs sm:text-sm text-gray-900 flex items-center gap-2">
                <Table className="w-4 h-4 text-brand-600" />
                Dining Preference & Location
              </h3>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrderType('dine_in')}
                  className={`p-3 rounded-xl border text-center transition-all min-h-[50px] ${
                    orderType === 'dine_in'
                      ? 'border-brand-500 bg-brand-50 text-brand-900 font-bold shadow-xs'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  <p className="text-xs sm:text-sm">🍽️ Dine In</p>
                  <p className="text-[10px] text-gray-500">Serve at Table</p>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderType('takeaway')}
                  className={`p-3 rounded-xl border text-center transition-all min-h-[50px] ${
                    orderType === 'takeaway'
                      ? 'border-brand-500 bg-brand-50 text-brand-900 font-bold shadow-xs'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  <p className="text-xs sm:text-sm">🥡 Takeaway</p>
                  <p className="text-[10px] text-gray-500">Pack for Pickup</p>
                </button>
              </div>

              {orderType === 'dine_in' && (
                <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs">
                  <span className="font-semibold text-gray-700">Assigned Table Number:</span>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-400">#</span>
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-14 px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-center font-black text-brand-600 text-base focus:outline-none min-h-[38px]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Item List */}
            <div className="space-y-2.5">
              <h3 className="font-bold text-xs sm:text-sm text-gray-800">Selected Items ({totalItemsCount})</h3>
              {cart.map((item) => (
                <CartItem key={item.id || item._id} item={item} />
              ))}
            </div>

            {/* Special Instructions for Chef */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                <FileText className="w-4 h-4 text-brand-600" />
                Cooking or Special Requests (Optional)
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Less spicy, no onions, extra napkins, separate gravy..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 text-base sm:text-xs bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
              ></textarea>
            </div>

          </div>

          {/* Right: Bill Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-md sticky top-28 space-y-4">
              <h3 className="font-black text-base text-gray-900 pb-2.5 border-b border-gray-100">
                Bill Summary
              </h3>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({totalItemsCount} items)</span>
                  <span className="font-bold text-gray-900">₹{subTotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>GST / Tax (5%)</span>
                  <span className="font-semibold text-gray-800">₹{taxAmount.toFixed(2)}</span>
                </div>

                {orderType === 'takeaway' && (
                  <div className="flex justify-between text-gray-600">
                    <span>Packaging Charge</span>
                    <span className="font-semibold text-gray-800">₹{serviceCharge.toFixed(2)}</span>
                  </div>
                )}

                <div className="pt-2.5 border-t border-gray-100 flex justify-between items-baseline">
                  <div>
                    <span className="font-black text-base text-gray-900">Grand Total</span>
                    <span className="block text-[10px] text-gray-400">All taxes included</span>
                  </div>
                  <span className="font-black text-xl sm:text-2xl text-brand-600">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Proceed to checkout CTA */}
              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-black text-sm sm:text-base shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 active:scale-98 transition-all min-h-[52px]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 p-2.5 bg-emerald-50 text-emerald-800 rounded-xl text-[11px]">
                <UtensilsCrossed className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Orders are sent straight to kitchen screens or Captain via WhatsApp.</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
