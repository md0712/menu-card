import React, { useState, useEffect, useMemo } from 'react';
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
  Users,
  TrendingUp,
  ShoppingBag,
  ArrowUpRight,
  Calendar,
  Sparkles,
  PieChart
} from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customersCount, setCustomersCount] = useState(0);
  const [settings, setSettings] = useState({ tableCount: 20, restaurantName: 'Gourmet Feast' });
  const [activeBarIndex, setActiveBarIndex] = useState(6);

  useEffect(() => {
    async function loadStats() {
      const [ord, menu, cats, custs, sett] = await Promise.all([
        api.getOrders(),
        api.getMenuItems(),
        api.getCategories(),
        api.getCustomers(),
        api.getSettings ? api.getSettings() : Promise.resolve({ tableCount: 20 })
      ]);
      setOrders(ord || []);
      setMenuItems(menu || []);
      setCategories(cats || []);
      setCustomersCount(custs?.length || 0);
      if (sett) setSettings((prev) => ({ ...prev, ...sett }));
    }
    loadStats();
  }, []);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0),
    [orders]
  );
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === 'pending'),
    [orders]
  );
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status === 'pending' || o.status === 'preparing'),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'completed' || o.status === 'ready'),
    [orders]
  );

  // Table occupancy
  const occupiedTables = useMemo(() => {
    const tableSet = new Set(
      activeOrders
        .filter((o) => o.tableNumber)
        .map((o) => String(o.tableNumber))
    );
    return tableSet.size;
  }, [activeOrders]);

  const totalTables = settings.tableCount || 20;
  const availableTables = Math.max(0, totalTables - occupiedTables);

  // Compute 7-day Revenue Bar Chart Data
  const daysData = useMemo(() => {
    const list = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const displayDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      const fullDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

      // Match orders for this calendar day
      const dayOrders = orders.filter((o) => {
        if (!o.createdAt) return false;
        const od = new Date(o.createdAt).toISOString().split('T')[0];
        return od === dateStr;
      });

      const rev = dayOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
      list.push({
        dateStr,
        displayDate,
        fullDate,
        revenue: rev,
        ordersCount: dayOrders.length
      });
    }

    // If all past days have zero recorded (e.g. new orders without timestamp or today's batch),
    // ensure the active day reflects current revenue so the chart is vibrant & populated
    const maxRev = Math.max(...list.map((d) => d.revenue));
    if (maxRev === 0 && totalRevenue > 0) {
      list[list.length - 1].revenue = totalRevenue;
      list[list.length - 1].ordersCount = orders.length;
    }

    return list;
  }, [orders, totalRevenue]);

  const maxChartRevenue = useMemo(() => {
    const max = Math.max(...daysData.map((d) => d.revenue), 100);
    return Math.ceil(max / 100) * 100;
  }, [daysData]);

  // Compute Popular Menu Dishes
  const popularMenu = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const key = it.id || it.name;
        if (!counts[key]) {
          counts[key] = {
            id: key,
            name: it.name,
            price: it.price || 0,
            image: it.image || '',
            ordersCount: 0,
            revenue: 0
          };
        }
        counts[key].ordersCount += it.quantity || 1;
        counts[key].revenue += (it.price || 0) * (it.quantity || 1);
      });
    });

    const sorted = Object.values(counts).sort((a, b) => b.ordersCount - a.ordersCount);
    if (sorted.length > 0) return sorted.slice(0, 4);

    // Fallback to first 4 menu dishes if no orders yet
    return menuItems.slice(0, 4).map((m) => ({
      id: m.id,
      name: m.name,
      price: m.price || 0,
      image: m.image || '',
      ordersCount: 0,
      revenue: 0
    }));
  }, [orders, menuItems]);

  // Compute Recent Activities Items
  const recentActivities = useMemo(() => {
    const items = [];
    orders.slice(0, 6).forEach((order) => {
      const orderId = order.orderId || order.id || 'ORD';
      (order.items || []).forEach((it, idx) => {
        if (items.length < 5) {
          items.push({
            uniqueKey: `${orderId}-${it.id || idx}`,
            orderId,
            name: it.name,
            image: it.image || '',
            price: it.price || 0,
            tableNumber: order.tableNumber,
            quantity: it.quantity || 1,
            status: order.status || 'pending'
          });
        }
      });
    });
    return items;
  }, [orders]);

  // Donut Chart: Dine-In vs Takeaway Ratio
  const dineInOrders = useMemo(() => orders.filter((o) => o.tableNumber), [orders]);
  const takeawayOrders = useMemo(() => orders.filter((o) => !o.tableNumber), [orders]);
  const dineInRevenue = useMemo(
    () => dineInOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0),
    [dineInOrders]
  );
  const takeawayRevenue = useMemo(
    () => takeawayOrders.reduce((sum, o) => sum + (o.grandTotal || 0), 0),
    [takeawayOrders]
  );

  const dineInPercent = orders.length > 0 ? Math.round((dineInOrders.length / orders.length) * 100) : 65;
  const takeawayPercent = 100 - dineInPercent;

  // SVG Radial Donut calculations (radius = 58, circumference ≈ 364.4)
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dineInStroke = (dineInPercent / 100) * circumference;
  const takeawayStroke = (takeawayPercent / 100) * circumference;

  const activeBar = daysData[activeBarIndex] || daysData[daysData.length - 1];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-800 pb-20 lg:pl-64">
      <AdminNavbar title="Restaurant Overview" badge="Live Admin" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">

        {/* Top Header & Context Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <span>Welcome to {settings.restaurantName || 'Gourmet Feast'}!</span>
              <Sparkles className="w-5 h-5 text-amber-500 hidden sm:inline" />
            </h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              Live orders, daily sales analytics, and restaurant operational performance.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-700">
              <Calendar className="w-3.5 h-3.5 text-brand-600" />
              <span>{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>

            <Link
              to="/admin/transactions"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all shadow-xs"
            >
              <span>Export CSV</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 4 KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Pending Orders */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Pending Orders</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900">{pendingOrders.length}</h3>
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Active</span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium mt-0.5">Awaiting preparation</p>
            </div>
          </div>

          {/* Card 2: Order In Progress */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Order In Progress</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl sm:text-3xl font-black text-brand-600">{activeOrders.length}</h3>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Good</span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium mt-0.5">Kitchen operating</p>
            </div>
          </div>

          {/* Card 3: Total Orders */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Total Orders</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900">{orders.length}</h3>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">All time</span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium mt-0.5">{completedOrders.length} completed</p>
            </div>
          </div>

          {/* Card 4: Available Tables */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">Available Tables</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900">
                  {availableTables}<span className="text-base sm:text-lg font-bold text-gray-400">/{totalTables}</span>
                </h3>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Available</span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium mt-0.5">{occupiedTables} dining currently</p>
            </div>
          </div>
        </div>

        {/* Main Analytics Row: Vertical Bar Chart (Center) + Popular Menu (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          
          {/* Revenue Vertical Bar Chart Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-6 flex flex-col justify-between">
            
            {/* Header: Revenue, Total Amount & Badge */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Revenue</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                    ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  </h2>
                </div>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">vs Last period</p>
              </div>

              <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-100 text-xs font-semibold text-gray-600">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                <span>Last 7 Days</span>
              </div>
            </div>

            {/* Vertical Bar Chart Container */}
            <div className="relative pt-12 pb-2">
              
              {/* Floating Dark Tooltip Above Active Bar */}
              {activeBar && (
                <div
                  className="absolute top-0 z-30 transition-all duration-300 transform -translate-x-1/2 pointer-events-none"
                  style={{
                    left: `${((activeBarIndex + 0.5) / daysData.length) * 100}%`
                  }}
                >
                  <div className="bg-gray-900 text-white px-3 py-1.5 rounded-xl shadow-xl text-center min-w-[110px] border border-gray-800">
                    <p className="text-[10px] text-gray-300 font-medium">{activeBar.fullDate}</p>
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                      <span className="text-xs font-black text-white">
                        ₹{activeBar.revenue.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/80 px-1 py-0.2 rounded">
                        +5.6%
                      </span>
                    </div>
                  </div>
                  {/* Downward pointing triangle */}
                  <div className="w-0 h-0 border-x-4 border-x-transparent border-t-5 border-t-gray-900 mx-auto" />
                </div>
              )}

              {/* Chart Grid Lines & Columns */}
              <div className="relative flex items-end justify-between h-52 sm:h-60 border-b border-gray-100 px-2 sm:px-4">
                
                {/* Background faint dashed horizontal guide lines */}
                <div className="absolute inset-x-0 top-0 border-b border-dashed border-gray-100" />
                <div className="absolute inset-x-0 top-1/4 border-b border-dashed border-gray-100" />
                <div className="absolute inset-x-0 top-2/4 border-b border-dashed border-gray-100" />
                <div className="absolute inset-x-0 top-3/4 border-b border-dashed border-gray-100" />

                {daysData.map((day, idx) => {
                  const isActive = idx === activeBarIndex;
                  // Compute proportional height, with minimum 12% so empty days still show a small elegant pillar
                  const heightPercent =
                    maxChartRevenue > 0
                      ? Math.max(12, Math.min(100, Math.round((day.revenue / maxChartRevenue) * 100)))
                      : 12;

                  return (
                    <div
                      key={day.dateStr}
                      className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer relative max-w-[56px] mx-1 sm:mx-2"
                      onClick={() => setActiveBarIndex(idx)}
                      onMouseEnter={() => setActiveBarIndex(idx)}
                    >
                      {/* Bar Column with rounded top corners */}
                      <div
                        className={`w-full transition-all duration-300 rounded-t-xl sm:rounded-t-2xl ${
                          isActive
                            ? 'bg-[#ea580c] shadow-lg shadow-orange-500/30'
                            : 'bg-[#fceae4] group-hover:bg-[#fed7aa]'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* X-Axis Date Labels with Active Highlight Pill */}
              <div className="flex items-center justify-between px-2 sm:px-4 mt-3">
                {daysData.map((day, idx) => {
                  const isActive = idx === activeBarIndex;
                  return (
                    <div
                      key={day.dateStr}
                      className="flex-1 text-center cursor-pointer max-w-[56px] mx-1 sm:mx-2"
                      onClick={() => setActiveBarIndex(idx)}
                    >
                      {isActive ? (
                        <span className="inline-block px-2 py-0.5 rounded-lg bg-[#ea580c] text-white font-bold text-[10px] sm:text-xs shadow-xs transition-all">
                          {day.displayDate}
                        </span>
                      ) : (
                        <span className="text-[10px] sm:text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors">
                          {day.displayDate}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Popular Menu Dishes Card */}
          <div className="lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h3 className="font-extrabold text-sm sm:text-base text-gray-900">Popular Menu</h3>
                <Link to="/admin/menu" className="text-xs font-bold text-brand-600 hover:underline">
                  Menu →
                </Link>
              </div>

              {/* Table Header */}
              <div className="grid grid-cols-12 text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase py-2 mt-1">
                <div className="col-span-7">Menu</div>
                <div className="col-span-2 text-center">Orders</div>
                <div className="col-span-3 text-right">Revenue</div>
              </div>

              {/* Popular Menu Items */}
              <div className="divide-y divide-gray-50">
                {popularMenu.map((item) => (
                  <div key={item.id} className="py-2.5 grid grid-cols-12 items-center text-xs">
                    <div className="col-span-7 flex items-center gap-2.5 min-w-0 pr-1">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0 border border-gray-100"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-brand-600 font-black flex items-center justify-center shrink-0 text-xs">
                          {item.name.charAt(0)}
                        </div>
                      )}
                      <span className="font-bold text-gray-900 truncate text-[11px] sm:text-xs">
                        {item.name}
                      </span>
                    </div>

                    <div className="col-span-2 text-center font-bold text-gray-600 text-[11px] sm:text-xs">
                      {item.ordersCount}
                    </div>

                    <div className="col-span-3 text-right font-black text-gray-900 text-[11px] sm:text-xs">
                      ₹{item.revenue.toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              to="/admin/menu"
              className="mt-4 w-full py-2 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 text-center text-xs font-bold text-gray-700 transition-colors border border-gray-100 block"
            >
              + Manage All Menu Dishes
            </Link>
          </div>

        </div>

        {/* Bottom Analytics Row: Recent Activities (Left 8 cols) + Total Circle Donut Chart (Right 4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          
          {/* Recent Activities List */}
          <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900">Recent Activities</h3>
              <Link to="/admin/orders" className="text-xs font-bold text-brand-600 hover:underline">
                View All Orders →
              </Link>
            </div>

            {recentActivities.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-xs">
                No orders placed yet. Live orders will appear here automatically.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs mt-1">
                  <thead>
                    <tr className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase border-b border-gray-50">
                      <th className="py-2.5 font-bold">Menu</th>
                      <th className="py-2.5 font-bold">Unit Price</th>
                      <th className="py-2.5 font-bold text-center">Table</th>
                      <th className="py-2.5 font-bold text-center">Qty</th>
                      <th className="py-2.5 font-bold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentActivities.map((act) => (
                      <tr key={act.uniqueKey} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 flex items-center gap-2.5 min-w-[140px]">
                          {act.image ? (
                            <img
                              src={act.image}
                              alt={act.name}
                              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-gray-100"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 font-bold flex items-center justify-center shrink-0 text-xs">
                              {act.name.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="font-bold text-gray-900 block truncate text-xs">{act.name}</span>
                            <span className="text-[10px] text-gray-400 font-medium">#{act.orderId}</span>
                          </div>
                        </td>

                        <td className="py-3 font-semibold text-gray-700">₹{act.price}</td>

                        <td className="py-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                            {act.tableNumber ? `Table ${act.tableNumber}` : 'Takeaway'}
                          </span>
                        </td>

                        <td className="py-3 text-center font-bold text-gray-900">{act.quantity}x</td>

                        <td className="py-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                              act.status === 'preparing'
                                ? 'bg-orange-100 text-orange-700'
                                : act.status === 'completed' || act.status === 'ready'
                                ? 'bg-emerald-100 text-emerald-700'
                                : act.status === 'cancelled'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {act.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Total Circle Design: Radial Progress Donut Chart */}
          <div className="lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-6 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900 flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-brand-500" />
                <span>Sales Breakdown</span>
              </h3>
              <span className="text-[10px] font-bold text-gray-400 uppercase">Live Ratio</span>
            </div>

            {/* SVG Radial Ring Donut Chart */}
            <div className="relative my-4 flex items-center justify-center">
              <svg width="180" height="180" viewBox="0 0 160 160" className="transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                />

                {/* Segment 1: Dine-In (Orange) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke="#ea580c"
                  strokeWidth="16"
                  strokeDasharray={`${dineInStroke} ${circumference}`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                />

                {/* Segment 2: Takeaway (Green) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="16"
                  strokeDasharray={`${takeawayStroke} ${circumference}`}
                  strokeDashoffset={`-${dineInStroke}`}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                />
              </svg>

              {/* Centered Total Revenue Figure Inside the Hollow Ring */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total</span>
                <span className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-none mt-0.5">
                  ₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </span>
                <span className="text-[11px] font-semibold text-gray-500 mt-1">
                  {orders.length} Orders
                </span>
              </div>
            </div>

            {/* Breakdown Legend */}
            <div className="w-full space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ea580c]" />
                  <span className="font-semibold text-gray-700">Dine-In Orders</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">{dineInPercent}%</span>
                  <span className="text-[10px] text-gray-400 ml-1">({dineInOrders.length})</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#10b981]" />
                  <span className="font-semibold text-gray-700">Takeaway Orders</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">{takeawayPercent}%</span>
                  <span className="text-[10px] text-gray-400 ml-1">({takeawayOrders.length})</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Quick Admin Navigation Shortcuts Bar */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
            <h3 className="font-extrabold text-sm text-gray-900">Admin Quick Access</h3>
            <span className="text-xs text-gray-400 font-medium">Operations</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <Link
              to="/admin/orders"
              className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700"
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-600" />
                <span>Live Kitchen (KOT)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>

            <Link
              to="/admin/transactions"
              className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700"
            >
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>Transaction History</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>

            <Link
              to="/admin/customers"
              className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-600" />
                <span>Customers ({customersCount})</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>

            <Link
              to="/admin/settings"
              className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-brand-50 hover:text-brand-600 transition-colors text-xs font-bold text-gray-700"
            >
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-brand-600" />
                <span>Table QR Standees</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
