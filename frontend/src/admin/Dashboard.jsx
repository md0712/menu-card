import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  Utensils,
  Clock,
  CheckCircle,
  ChevronRight,
  Eye,
  Plus,
  QrCode,
  Users
} from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customersCount, setCustomersCount] = useState(0);

  useEffect(() => {
    async function loadStats() {
      const [ord, menu, cats, custs] = await Promise.all([
        api.getOrders(),
        api.getMenuItems(),
        api.getCategories(),
        api.getCustomers()
      ]);
      setOrders(ord);
      setMenuItems(menu);
      setCategories(cats);
      setCustomersCount(custs.length);
    }
    loadStats();
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const activeOrders = orders.filter((o) => o.status === 'pending' || o.status === 'preparing');

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20">
      
      <AdminNavbar title="Restaurant Overview" badge="Active Session" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* KPI Metric Cards - 2 cols on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          <Link
            to="/admin/transactions"
            className="bg-white p-3.5 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between hover:border-brand-300 hover:shadow-md transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider group-hover:text-brand-600 transition-colors">Total Sales</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <h3 className="text-lg sm:text-2xl font-black text-gray-900">₹{totalRevenue.toFixed(0)}</h3>
              <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span>View Transactions</span>
                <span>→</span>
              </p>
            </div>
          </Link>

          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Active Orders</span>
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-500 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <h3 className="text-lg sm:text-2xl font-black text-brand-600">{activeOrders.length}</h3>
              <p className="text-[10px] text-brand-700 font-semibold">{pendingOrders.length} pending</p>
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Menu Dishes</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <h3 className="text-lg sm:text-2xl font-black text-gray-900">{menuItems.length}</h3>
              <p className="text-[10px] text-gray-400 font-semibold">{categories.length} categories</p>
            </div>
          </div>

          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Completed</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <h3 className="text-lg sm:text-2xl font-black text-gray-900">
                {orders.filter((o) => o.status === 'completed').length}
              </h3>
              <p className="text-[10px] text-gray-400 font-semibold">Served dishes</p>
            </div>
          </div>

        </div>

        {/* Quick Actions & Recent Orders Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          
          {/* Recent Orders List */}
          <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900">Recent Customer Orders</h3>
              <Link to="/admin/orders" className="text-xs font-bold text-brand-600 hover:underline">
                View All →
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-xs">
                No orders placed yet. Live orders will appear here automatically.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {orders.slice(0, 5).map((order) => {
                  const orderId = order.orderId || order.id;
                  return (
                    <div key={orderId} className="py-3 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-gray-900">#{orderId}</span>
                          <span className="text-gray-500 font-medium truncate">({order.customerName || 'Guest'})</span>
                          <span className="px-1.5 py-0.2 rounded-full font-bold text-[9px] bg-gray-100 text-gray-700">
                            {order.tableNumber ? `Table ${order.tableNumber}` : 'Takeaway'}
                          </span>
                        </div>
                        <p className="text-gray-400 text-[11px] mt-0.5">
                          {order.items?.length} items • ₹{order.grandTotal}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                            order.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : order.status === 'preparing'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'ready'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {order.status}
                        </span>
                        <Link
                          to="/admin/orders"
                          className="p-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-5 space-y-2.5">
              <h3 className="font-extrabold text-sm text-gray-900">Admin Actions</h3>

              <Link
                to="/admin/customers"
                className="flex items-center justify-between p-3 rounded-xl bg-brand-50/60 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-900 min-h-[44px] border border-brand-200/60"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-brand-600" />
                  <span>Customer Directory & Orders ({customersCount})</span>
                </div>
                <ChevronRight className="w-4 h-4 text-brand-500" />
              </Link>
              
              <Link
                to="/admin/menu"
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700 min-h-[44px]"
              >
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-brand-600" />
                  <span>Add New Menu Dish</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>

              <Link
                to="/admin/orders"
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700 min-h-[44px]"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-600" />
                  <span>Live Kitchen Display (KOT)</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>

              <Link
                to="/admin/settings"
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700 min-h-[44px]"
              >
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-brand-600" />
                  <span>Generate Table QR Standees</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
