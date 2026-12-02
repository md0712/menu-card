import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Search,
  Printer,
  ChevronRight,
  Receipt,
  UtensilsCrossed,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  MapPin,
  CheckCircle2,
  Calendar,
  User,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { printCustomerBill } from '../utils/billPrinter';
import LiveOrderTracker from '../components/LiveOrderTracker';

export default function OrderHistory() {
  const { currentUser, setAuthModalOpen } = useAuth();
  const { tableNumber } = useCart();
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    loadOrders();
  }, [currentUser]);

  const loadOrders = async () => {
    setLoading(true);
    setSearched(false);
    try {
      const allOrders = await api.getOrders();
      let customerOrders = [];

      // 1. If user is signed in: strictly show only their orders
      if (currentUser) {
        const cleanUserPhone = (currentUser.phoneNumber || '').replace(/\D/g, '');
        customerOrders = allOrders.filter((o) => {
          const oPhone = (o.customerPhone || '').replace(/\D/g, '');
          const matchesPhone = cleanUserPhone && oPhone && (oPhone.includes(cleanUserPhone) || cleanUserPhone.includes(oPhone));
          const matchesUid = currentUser.uid && (o.uid === currentUser.uid || o.userId === currentUser.uid);
          const matchesEmail = currentUser.email && o.customerEmail === currentUser.email;
          return matchesPhone || matchesUid || matchesEmail;
        });
      } else {
        // 2. If user is a fresh guest (not signed in):
        // Only load the order placed during this specific browser session
        try {
          const sessionOrderStr = sessionStorage.getItem('guest_recent_order');
          if (sessionOrderStr) {
            const sessionOrder = JSON.parse(sessionOrderStr);
            const freshMatch = allOrders.find(
              (o) => o.orderId === sessionOrder.orderId || o.id === sessionOrder.id
            );
            customerOrders = freshMatch ? [freshMatch] : [sessionOrder];
          } else {
            // New user without sign-in starts completely fresh!
            customerOrders = [];
          }
        } catch (_) {
          customerOrders = [];
        }
      }

      setOrders(customerOrders);

      if (customerOrders.length > 0) {
        const active = customerOrders.find(
          (o) => o.status === 'pending' || o.status === 'preparing' || o.status === 'ready'
        );
        setSelectedOrder(active || customerOrders[0]);
      } else {
        setSelectedOrder(null);
      }
    } catch (err) {
      console.error('Failed to load order history:', err);
    } finally {
      setLoading(false);
    }
  };

  // Manual Lookup by Order ID or Phone Number
  const handleLookup = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      loadOrders();
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const allOrders = await api.getOrders();
      const q = searchQuery.toLowerCase().trim();
      const cleanQ = q.replace(/\D/g, '');

      const matches = allOrders.filter((o) => {
        const orderId = (o.orderId || o.id || '').toLowerCase();
        const phone = (o.customerPhone || '').replace(/\D/g, '');
        const matchesOrderId = orderId.includes(q);
        const matchesPhone = cleanQ.length >= 4 && phone.includes(cleanQ);
        return matchesOrderId || matchesPhone;
      });

      setOrders(matches);
      if (matches.length > 0) {
        setSelectedOrder(matches[0]);
      } else {
        setSelectedOrder(null);
      }
    } catch (err) {
      console.error('Order lookup error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderCompleted = async (orderToComplete) => {
    const targetId = orderToComplete?.orderId || orderToComplete?.id;
    if (!targetId) return;

    try {
      await api.updateOrderStatus(targetId, 'completed');
      setOrders((prev) =>
        prev.map((o) => ((o.orderId || o.id) === targetId ? { ...o, status: 'completed' } : o))
      );
      setSelectedOrder((prev) =>
        prev && (prev.orderId || prev.id) === targetId ? { ...prev, status: 'completed' } : prev
      );
      try {
        const recentStr = sessionStorage.getItem('guest_recent_order');
        if (recentStr) {
          const recent = JSON.parse(recentStr);
          if (recent.orderId === targetId || recent.id === targetId) {
            sessionStorage.setItem('guest_recent_order', JSON.stringify({ ...recent, status: 'completed' }));
          }
        }
      } catch (_) {}
    } catch (err) {
      console.error('Failed to complete order:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/60 pb-24 pt-4 sm:pt-8">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 space-y-6">
        
        {/* Header & Search Bar */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {currentUser ? 'Signed-In Customer' : 'Live Order Portal'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Order Track & History
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              {currentUser
                ? `Viewing verified orders for ${currentUser.displayName || currentUser.phoneNumber || currentUser.email}`
                : 'Track your live order status or enter your Order ID to track preparation'}
            </p>
          </div>

          {/* Quick Lookup Form */}
          <form onSubmit={handleLookup} className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Order ID or Mobile No..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[42px]"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition-all min-h-[42px]"
            >
              Track
            </button>
            <button
              type="button"
              onClick={loadOrders}
              className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors min-h-[42px]"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </form>
        </div>

        {/* Fresh Guest User Prompt (When not signed in and has no session orders) */}
        {!currentUser && orders.length === 0 && !searched && (
          <div className="bg-gradient-to-br from-brand-50/70 via-white to-amber-50/40 rounded-3xl p-6 sm:p-10 border border-brand-100 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-brand-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-500/30">
              <UtensilsCrossed className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900">
                Welcome to {settings?.shopName || settings?.restaurantName || 'Gourmet Feast'}!
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                You are currently browsing as a guest. Have you already placed an order at your table?
              </p>
            </div>

            {/* Quick Actions for Fresh Guests */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/menu"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black text-xs shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 transition-all min-h-[46px]"
              >
                <span>Order from Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-gray-50 text-gray-800 font-extrabold text-xs border border-gray-200 flex items-center justify-center gap-2 transition-all min-h-[46px] shadow-2xs"
              >
                <User className="w-4 h-4 text-brand-500" />
                <span>Sign In with Mobile OTP</span>
              </button>
            </div>

            <p className="text-[11px] text-gray-400 pt-2">
              Tip: If you placed an order at the counter, enter your 6-digit Order ID above to track your food.
            </p>
          </div>
        )}

        {/* Live Active Order Tracking Section (If an order is selected) */}
        {selectedOrder && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-black uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-500" />
                <span>Live Status for Order #{selectedOrder.orderId || selectedOrder.id}</span>
              </h2>
              <button
                type="button"
                onClick={() => printCustomerBill(selectedOrder, settings)}
                className="text-xs font-bold text-gray-700 hover:text-brand-600 flex items-center gap-1.5 hover:underline"
              >
                <Printer className="w-3.5 h-3.5 text-brand-500" />
                <span>Print Bill Receipt (PDF)</span>
              </button>
            </div>

            <LiveOrderTracker
              order={selectedOrder}
              tableNumber={selectedOrder.tableNumber}
              orderType={selectedOrder.orderType}
              onOrderCompleted={(updated) => {
                const targetId = updated?.orderId || updated?.id;
                setOrders((prev) =>
                  prev.map((o) => ((o.orderId || o.id) === targetId ? { ...o, status: 'completed' } : o))
                );
                setSelectedOrder((prev) =>
                  prev && (prev.orderId || prev.id) === targetId ? { ...prev, status: 'completed' } : prev
                );
              }}
            />
          </div>
        )}

        {/* Order History Listing (Shows only user's or searched orders) */}
        {orders.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-black uppercase tracking-wider text-gray-500">
                {currentUser ? 'Your Order History' : 'Your Session Orders'} ({orders.length})
              </h2>
              <Link to="/menu" className="text-xs font-bold text-brand-600 hover:underline">
                Order More Dishes →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {orders.map((order) => {
                const orderId = order.orderId || order.id;
                const isSelected = selectedOrder && (selectedOrder.orderId === orderId || selectedOrder.id === orderId);

                return (
                  <div
                    key={orderId}
                    className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all ${
                      isSelected
                        ? 'border-brand-500 ring-2 ring-brand-500/10 shadow-md'
                        : 'border-gray-200/80 hover:border-brand-300 shadow-xs'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="space-y-0.5">
                        <span className="font-black text-sm text-gray-900">#{orderId}</span>
                        <div className="flex items-center gap-2 text-[11px] text-gray-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(order.createdAt || Date.now()).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                          <span>•</span>
                          <span>
                            {order.orderType === 'dine_in'
                              ? `Table #${order.tableNumber}`
                              : order.orderType === 'delivery'
                              ? 'Delivery'
                              : 'Takeaway'}
                          </span>
                        </div>
                        {order.customerAddress && (
                          <p className="text-[10px] text-gray-500 flex items-center gap-1 pt-0.5">
                            <MapPin className="w-3 h-3 text-brand-500 shrink-0" />
                            <span className="truncate max-w-[220px]">{order.customerAddress}</span>
                          </p>
                        )}
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${
                          order.status === 'pending'
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : order.status === 'preparing'
                            ? 'bg-blue-100 text-blue-800'
                            : order.status === 'ready'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.status || 'Confirmed'}
                      </span>
                    </div>

                    {/* Items Summary */}
                    <div className="py-3 space-y-1 text-xs">
                      {order.items?.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex justify-between text-gray-700">
                          <span>
                            <b className="text-brand-600">{item.quantity}x</b> {item.name}
                          </span>
                          <span className="font-semibold text-gray-900">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {order.items && order.items.length > 3 && (
                        <p className="text-[11px] text-gray-400 font-medium pt-0.5">
                          + {order.items.length - 3} more item(s)
                        </p>
                      )}
                    </div>

                    {/* Total & Action Buttons */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">
                          Total Amount
                        </span>
                        <span className="font-black text-sm text-brand-600">
                          ₹{Number(order.grandTotal).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => handleOrderCompleted(order)}
                            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all"
                            title="Confirm Order Picked Up / Completed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Picked / Completed</span>
                          </button>
                        )}

                        {/* Live Track Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                            isSelected
                              ? 'bg-brand-50 text-brand-600 border border-brand-200'
                              : 'bg-gray-100 hover:bg-brand-50 hover:text-brand-600 text-gray-700'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Track Live</span>
                        </button>

                        {/* Print Bill Button */}
                        <button
                          type="button"
                          onClick={() => printCustomerBill(order, settings)}
                          className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 transition-colors"
                          title="Print Tax Invoice"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* No Search Results */}
        {searched && orders.length === 0 && (
          <div className="bg-white rounded-3xl p-10 text-center border border-gray-100 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">No order found for "{searchQuery}"</h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              Please double check your Order ID (e.g. #GF-123456) or phone number and try again.
            </p>
            <button
              onClick={loadOrders}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Reset Search
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
