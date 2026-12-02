import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  Utensils,
  Clock,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  QrCode,
  Users,
  ShoppingBag,
  Calendar,
  Sparkles,
  PieChart,
  Download,
  FileText
} from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';

const toLocalDateKey = (input) => {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseLocalDateKey = (dateKey) => {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return new Date();
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const shiftDateKey = (dateKey, deltaDays) => {
  const d = parseLocalDateKey(dateKey);
  d.setDate(d.getDate() + deltaDays);
  return toLocalDateKey(d);
};

const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customersCount, setCustomersCount] = useState(0);
  const [settings, setSettings] = useState({ tableCount: 20, restaurantName: 'Gourmet Feast' });
  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey(new Date()));
  const [activeBarIndex, setActiveBarIndex] = useState(6);
  const dateInputRef = useRef(null);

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

  // Compute 7-day Revenue Bar Chart Data anchored on changeable selectedDate
  const daysData = useMemo(() => {
    const list = [];
    const anchor = parseLocalDateKey(selectedDate);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(anchor);
      d.setDate(d.getDate() - i);
      const dateStr = toLocalDateKey(d);
      const displayDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      const fullDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

      // Match orders for this calendar day (local timezone)
      const dayOrders = orders
        .filter((o) => {
          const orderKey = o.createdAt ? toLocalDateKey(o.createdAt) : todayKey;
          return orderKey === dateStr;
        })
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

      const rev = dayOrders.reduce((sum, o) => sum + Number(o.grandTotal || 0), 0);
      list.push({
        dateStr,
        displayDate,
        fullDate,
        revenue: rev,
        ordersCount: dayOrders.length,
        dayOrders
      });
    }

    return list;
  }, [orders, selectedDate, todayKey]);

  const selectedWeekOrders = useMemo(() => {
    const daySet = new Set(daysData.map((d) => d.dateStr));
    return orders
      .filter((o) => {
        const orderKey = o.createdAt ? toLocalDateKey(o.createdAt) : todayKey;
        return daySet.has(orderKey);
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [orders, daysData, todayKey]);

  const weekRevenue = useMemo(
    () => daysData.reduce((sum, d) => sum + Number(d.revenue || 0), 0),
    [daysData]
  );

  const prevWeekRevenue = useMemo(() => {
    const prevStart = shiftDateKey(selectedDate, -13);
    const prevEnd = shiftDateKey(selectedDate, -7);
    return orders.reduce((sum, o) => {
      const orderKey = o.createdAt ? toLocalDateKey(o.createdAt) : todayKey;
      if (orderKey >= prevStart && orderKey <= prevEnd) {
        return sum + Number(o.grandTotal || 0);
      }
      return sum;
    }, 0);
  }, [orders, selectedDate, todayKey]);

  const weekChangePercent = useMemo(() => {
    if (prevWeekRevenue <= 0) return weekRevenue > 0 ? 100 : 0;
    return Math.round(((weekRevenue - prevWeekRevenue) / prevWeekRevenue) * 1000) / 10;
  }, [weekRevenue, prevWeekRevenue]);

  const maxChartRevenue = useMemo(() => {
    const max = Math.max(...daysData.map((d) => d.revenue), 100);
    return Math.ceil(max / 100) * 100;
  }, [daysData]);

  const weekRangeLabel = useMemo(() => {
    if (daysData.length === 0) return '';
    return `${daysData[0].displayDate} - ${daysData[daysData.length - 1].displayDate}`;
  }, [daysData]);

  const selectedDateFormatted = useMemo(() => {
    return parseLocalDateKey(selectedDate).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, [selectedDate]);

  const handleShiftDate = (deltaDays) => {
    setSelectedDate((prev) => {
      const shifted = shiftDateKey(prev, deltaDays);
      return shifted > todayKey ? todayKey : shifted;
    });
    setActiveBarIndex(6);
  };

  const handleExportCSV = () => {
    const weekStart = daysData[0]?.dateStr || selectedDate;
    const weekEnd = daysData[daysData.length - 1]?.dateStr || selectedDate;
    const brandSlug = (settings.shopName || settings.restaurantName || 'Restaurant')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');

    let csvLines = [];
    if (selectedWeekOrders.length > 0) {
      const headers = [
        'Order ID',
        'Date',
        'Time',
        'Customer Name',
        'Mobile Number',
        'Order Type',
        'Table / Delivery Address',
        'Items',
        'Payment Method',
        'Payment Status',
        'Order Status',
        'Subtotal (INR)',
        'Tax (INR)',
        'Grand Total (INR)'
      ];
      const rows = selectedWeekOrders.map((o) => {
        const dt = o.createdAt ? new Date(o.createdAt) : new Date();
        const itemsText = (o.items || [])
          .map((it) => `${it.name} x${it.quantity || 1}`)
          .join('; ');
        const locationText =
          o.orderType === 'delivery'
            ? o.customerAddress || 'Delivery'
            : o.orderType === 'takeaway'
            ? 'Takeaway Counter'
            : `Table ${o.tableNumber || '1'}`;
        return [
          escapeCsv(o.orderId || o.id || ''),
          escapeCsv(dt.toLocaleDateString('en-IN')),
          escapeCsv(dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })),
          escapeCsv(o.customerName || 'Guest'),
          escapeCsv(o.customerPhone || ''),
          escapeCsv(o.orderType || 'dine_in'),
          escapeCsv(locationText),
          escapeCsv(itemsText),
          escapeCsv(o.paymentMethod || 'Counter'),
          escapeCsv(o.paymentStatus || 'unpaid'),
          escapeCsv(o.status || 'pending'),
          Number(o.subTotal || 0).toFixed(2),
          Number(o.taxAmount || 0).toFixed(2),
          Number(o.grandTotal || 0).toFixed(2)
        ].join(',');
      });
      csvLines = [headers.join(','), ...rows];
    } else {
      const headers = ['Date', 'Display Date', 'Orders Count', 'Revenue (INR)'];
      const rows = daysData.map((d) =>
        [
          escapeCsv(d.dateStr),
          escapeCsv(d.fullDate),
          d.ordersCount,
          Number(d.revenue || 0).toFixed(2)
        ].join(',')
      );
      csvLines = [headers.join(','), ...rows];
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + csvLines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${brandSlug}-Orders-${weekStart}-to-${weekEnd}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const printWin = window.open('', '_blank');
    if (!printWin) {
      alert('Please allow popups to export the PDF report.');
      return;
    }

    const brandName = settings.shopName || settings.restaurantName || 'Gourmet Feast';
    const startFull = daysData[0]?.fullDate || selectedDateFormatted;
    const endFull = daysData[daysData.length - 1]?.fullDate || selectedDateFormatted;

    const dailyRowsHtml = daysData
      .map(
        (d) => `
          <tr>
            <td>${escapeHtml(d.fullDate)}</td>
            <td style="text-align:center;">${d.ordersCount}</td>
            <td style="text-align:right;font-weight:700;">₹${Number(d.revenue || 0).toFixed(2)}</td>
          </tr>`
      )
      .join('');

    const orderRowsHtml =
      selectedWeekOrders.length > 0
        ? selectedWeekOrders
            .map((o) => {
              const dt = o.createdAt
                ? new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
                : '-';
              const itemsText = (o.items || [])
                .map((it) => `${it.name} x${it.quantity || 1}`)
                .join(', ');
              const loc =
                o.orderType === 'delivery'
                  ? o.customerAddress || 'Delivery'
                  : o.orderType === 'takeaway'
                  ? 'Takeaway'
                  : `Table #${o.tableNumber || '1'}`;
              return `
                <tr>
                  <td style="font-weight:700;">#${escapeHtml(o.orderId || o.id || '')}</td>
                  <td>${escapeHtml(dt)}</td>
                  <td>${escapeHtml(o.customerName || 'Guest')}${
                o.customerPhone ? `<br/><span style="color:#64748b;font-size:11px;">${escapeHtml(o.customerPhone)}</span>` : ''
              }</td>
                  <td>${escapeHtml(loc)}</td>
                  <td>${escapeHtml(itemsText || '-')}</td>
                  <td style="text-transform:uppercase;font-size:11px;font-weight:700;">${escapeHtml(o.status || 'pending')}</td>
                  <td style="text-align:right;font-weight:700;">₹${Number(o.grandTotal || 0).toFixed(2)}</td>
                </tr>`;
            })
            .join('')
        : `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:18px;">No orders found in ${escapeHtml(startFull)} - ${escapeHtml(endFull)}.</td></tr>`;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(brandName)} - Weekly Report (${escapeHtml(startFull)} to ${escapeHtml(endFull)})</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 12px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #ea580c; padding-bottom: 12px; margin-bottom: 16px; }
    .title { font-size: 20px; font-weight: 800; margin: 0; color: #0f172a; }
    .sub { font-size: 12px; color: #475569; margin-top: 4px; }
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
    .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
    .card-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
    .card-val { font-size: 18px; font-weight: 800; margin-top: 4px; color: #0f172a; }
    h2 { font-size: 14px; font-weight: 800; margin: 16px 0 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th, td { border: 1px solid #e2e8f0; padding: 7px 8px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; color: #334155; }
    .actions { text-align: right; margin-bottom: 12px; }
    .btn { background: #ea580c; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; }
    @media print { .actions { display: none; } body { margin: 12px; } }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="header">
    <div>
      <h1 class="title">${escapeHtml(brandName)} - Orders &amp; Revenue Report</h1>
      <div class="sub">Period: ${escapeHtml(startFull)} to ${escapeHtml(endFull)}</div>
    </div>
    <div style="text-align:right;font-size:11px;color:#475569;">
      Generated: ${escapeHtml(new Date().toLocaleString('en-IN'))}
    </div>
  </div>
  <div class="summary">
    <div class="card">
      <div class="card-label">Week Revenue</div>
      <div class="card-val">₹${weekRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
    </div>
    <div class="card">
      <div class="card-label">Orders in Period</div>
      <div class="card-val">${selectedWeekOrders.length}</div>
    </div>
    <div class="card">
      <div class="card-label">Avg Order Value</div>
      <div class="card-val">₹${selectedWeekOrders.length > 0 ? (weekRevenue / selectedWeekOrders.length).toFixed(2) : '0.00'}</div>
    </div>
  </div>
  <h2>Daily Breakdown (7 Days)</h2>
  <table>
    <thead>
      <tr><th>Date</th><th style="text-align:center;">Orders</th><th style="text-align:right;">Revenue</th></tr>
    </thead>
    <tbody>${dailyRowsHtml}</tbody>
  </table>
  <h2>Orders List</h2>
  <table>
    <thead>
      <tr><th>Order ID</th><th>Date &amp; Time</th><th>Customer</th><th>Location</th><th>Items</th><th>Status</th><th style="text-align:right;">Total</th></tr>
    </thead>
    <tbody>${orderRowsHtml}</tbody>
  </table>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    setTimeout(() => {
      try {
        printWin.focus();
        printWin.print();
      } catch (e) {
        // Ignore auto-print block
      }
    }, 300);
  };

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
            orderType: order.orderType || 'dine_in',
            quantity: it.quantity || 1,
            status: order.status || 'pending'
          });
        }
      });
    });
    return items;
  }, [orders]);

  // Donut Chart: Dine-In vs Takeaway/Delivery Ratio
  const dineInOrders = useMemo(
    () => orders.filter((o) => o.orderType === 'dine_in' || (!o.orderType && o.tableNumber)),
    [orders]
  );
  const takeawayOrders = useMemo(
    () => orders.filter((o) => o.orderType === 'takeaway' || o.orderType === 'delivery'),
    [orders]
  );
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
    <div className="min-h-screen bg-[#f8fafc] text-gray-800 pb-20 lg:pl-64 overflow-x-clip">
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
            {/* Changeable Date Selector with Prev / Next Controls */}
            <div className="flex items-center rounded-xl bg-gray-50 border border-gray-200 p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => handleShiftDate(-1)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-white transition-colors"
                title="Previous Day"
                aria-label="Previous Day"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    if (dateInputRef.current?.showPicker) {
                      dateInputRef.current.showPicker();
                    } else {
                      dateInputRef.current?.focus();
                      dateInputRef.current?.click();
                    }
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-white text-xs font-bold text-gray-800 transition-colors cursor-pointer"
                  title="Change Date"
                >
                  <Calendar className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  <span className="whitespace-nowrap">{selectedDateFormatted}</span>
                </button>
                <input
                  ref={dateInputRef}
                  type="date"
                  value={selectedDate}
                  max={todayKey}
                  onChange={(e) => {
                    if (e.target.value) {
                      const clamped = e.target.value > todayKey ? todayKey : e.target.value;
                      setSelectedDate(clamped);
                      setActiveBarIndex(6);
                    }
                  }}
                  className="sr-only"
                  aria-label="Select Dashboard Date"
                />
              </div>

              <button
                type="button"
                onClick={() => handleShiftDate(1)}
                disabled={selectedDate >= todayKey}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                title="Next Day"
                aria-label="Next Day"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {selectedDate !== todayKey && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(todayKey);
                  setActiveBarIndex(6);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 text-xs font-bold transition-colors"
              >
                Today
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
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
            
            {/* Header: Revenue, Total Amount & Changeable Week Selector */}
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Revenue</span>
                <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                    ₹{weekRevenue.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  </h2>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      weekChangePercent >= 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {weekChangePercent >= 0 ? `+${weekChangePercent}%` : `${weekChangePercent}%`}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                  {selectedWeekOrders.length} {selectedWeekOrders.length === 1 ? 'order' : 'orders'} in selected 7 days vs prior week
                </p>
              </div>

              <div className="flex items-center gap-1 bg-gray-50 px-1.5 py-1 rounded-xl border border-gray-200 text-xs font-bold text-gray-700">
                <button
                  type="button"
                  onClick={() => handleShiftDate(-7)}
                  className="p-1 rounded-lg hover:bg-white text-gray-500 hover:text-gray-900 transition-colors"
                  title="Previous Week"
                  aria-label="Previous Week"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse mx-0.5" />
                <span className="whitespace-nowrap px-1">{weekRangeLabel}</span>
                <button
                  type="button"
                  onClick={() => handleShiftDate(7)}
                  disabled={selectedDate >= todayKey}
                  className="p-1 rounded-lg hover:bg-white text-gray-500 hover:text-gray-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  title="Next Week"
                  aria-label="Next Week"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Vertical Bar Chart Container */}
            <div className="relative pt-14 pb-2">
              
              {/* Floating Dark Tooltip Above Active/Hovered Bar (Edge-clamped for mobile) */}
              {activeBar && (
                <div
                  className={`absolute top-0 z-30 transition-all duration-300 pointer-events-none ${
                    activeBarIndex === 0
                      ? 'left-0 translate-x-0'
                      : activeBarIndex === daysData.length - 1
                      ? 'right-0 translate-x-0'
                      : '-translate-x-1/2'
                  }`}
                  style={
                    activeBarIndex === 0 || activeBarIndex === daysData.length - 1
                      ? undefined
                      : { left: `${((activeBarIndex + 0.5) / daysData.length) * 100}%` }
                  }
                >
                  <div className="bg-gray-900 text-white px-3 py-1.5 rounded-xl shadow-xl text-center min-w-[126px] border border-gray-800">
                    <p className="text-[10px] text-gray-300 font-medium">{activeBar.fullDate}</p>
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                      <span className="text-xs font-black text-white">
                        ₹{activeBar.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-[9px] font-bold text-amber-300 bg-white/10 px-1.5 py-0.2 rounded">
                        {activeBar.ordersCount} {activeBar.ordersCount === 1 ? 'Order' : 'Orders'}
                      </span>
                    </div>
                  </div>
                  {/* Downward pointing triangle */}
                  <div
                    className={`w-0 h-0 border-x-4 border-x-transparent border-t-5 border-t-gray-900 ${
                      activeBarIndex === 0
                        ? 'ml-5'
                        : activeBarIndex === daysData.length - 1
                        ? 'ml-auto mr-5'
                        : 'mx-auto'
                    }`}
                  />
                </div>
              )}

              {/* Chart Grid Lines & Columns */}
              <div className="relative flex items-end justify-between h-48 sm:h-56 border-b border-gray-100 px-1 sm:px-4">
                
                {/* Background faint dashed horizontal guide lines */}
                <div className="absolute inset-x-0 top-0 border-b border-dashed border-gray-100" />
                <div className="absolute inset-x-0 top-1/4 border-b border-dashed border-gray-100" />
                <div className="absolute inset-x-0 top-2/4 border-b border-dashed border-gray-100" />
                <div className="absolute inset-x-0 top-3/4 border-b border-dashed border-gray-100" />

                {daysData.map((day, idx) => {
                  const isActive = idx === activeBarIndex;
                  const heightPercent =
                    maxChartRevenue > 0
                      ? Math.max(12, Math.min(100, Math.round((day.revenue / maxChartRevenue) * 100)))
                      : 12;

                  return (
                    <div
                      key={day.dateStr}
                      className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer relative max-w-[56px] mx-0.5 sm:mx-2"
                      onClick={() => setActiveBarIndex(idx)}
                      onMouseEnter={() => setActiveBarIndex(idx)}
                    >
                      {/* Bar Column with rounded top corners */}
                      <div
                        className={`w-full transition-all duration-300 rounded-t-lg sm:rounded-t-2xl ${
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
              <div className="flex items-center justify-between px-1 sm:px-4 mt-2.5 sm:mt-3">
                {daysData.map((day, idx) => {
                  const isActive = idx === activeBarIndex;
                  return (
                    <div
                      key={day.dateStr}
                      className="flex-1 text-center cursor-pointer max-w-[56px] mx-0.5 sm:mx-2"
                      onClick={() => setActiveBarIndex(idx)}
                      onMouseEnter={() => setActiveBarIndex(idx)}
                    >
                      {isActive ? (
                        <span className="inline-block px-1.5 sm:px-2 py-0.5 rounded-lg bg-[#ea580c] text-white font-bold text-[9px] sm:text-xs shadow-xs transition-all whitespace-nowrap">
                          {day.displayDate}
                        </span>
                      ) : (
                        <span className="text-[9px] sm:text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors whitespace-nowrap">
                          {day.displayDate}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Hovered / Selected Day Orders Breakdown */}
            {activeBar && (
              <div className="mt-4 pt-3.5 border-t border-gray-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-gray-900">
                      Orders on {activeBar.fullDate}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200">
                      {activeBar.ordersCount} {activeBar.ordersCount === 1 ? 'Order' : 'Orders'}
                    </span>
                  </div>
                  <Link to="/admin/orders" className="text-[11px] font-bold text-brand-600 hover:underline">
                    Manage Orders →
                  </Link>
                </div>

                {activeBar.dayOrders.length === 0 ? (
                  <p className="text-xs text-gray-400 font-medium bg-gray-50/80 border border-dashed border-gray-200 rounded-xl px-3.5 py-3 text-center">
                    No orders recorded on {activeBar.fullDate}. Hover or tap another day bar to inspect orders.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {activeBar.dayOrders.map((ord) => {
                      const itemsSummary = (ord.items || [])
                        .slice(0, 3)
                        .map((it) => `${it.name} x${it.quantity || 1}`)
                        .join(', ');
                      const extraCount = (ord.items || []).length - 3;
                      const timeStr = ord.createdAt
                        ? new Date(ord.createdAt).toLocaleTimeString('en-IN', {
                            hour: 'numeric',
                            minute: '2-digit'
                          })
                        : '';
                      const locationLabel =
                        ord.orderType === 'delivery'
                          ? 'Delivery'
                          : ord.orderType === 'takeaway'
                          ? 'Takeaway'
                          : `Table #${ord.tableNumber || '1'}`;

                      return (
                        <div
                          key={ord.id || ord.orderId}
                          className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gray-50/90 border border-gray-100 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black text-gray-900">#{ord.orderId || ord.id}</span>
                              <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 text-[10px] font-bold text-gray-600">
                                {locationLabel}
                              </span>
                              {(ord.customerName || ord.customerPhone) && (
                                <span className="text-[11px] font-semibold text-gray-600 truncate">
                                  {ord.customerName || ord.customerPhone}
                                </span>
                              )}
                              {timeStr && (
                                <span className="text-[10px] text-gray-400">{timeStr}</span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 truncate mt-0.5">
                              {itemsSummary || 'Order items'}
                              {extraCount > 0 ? ` +${extraCount} more` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                ord.status === 'preparing'
                                  ? 'bg-orange-100 text-orange-700'
                                  : ord.status === 'completed' || ord.status === 'ready'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : ord.status === 'cancelled'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {ord.status || 'pending'}
                            </span>
                            <span className="font-black text-gray-900">
                              ₹{Number(ord.grandTotal || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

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
                            {act.orderType === 'dine_in'
                              ? `Table ${act.tableNumber || '1'}`
                              : act.orderType === 'delivery'
                              ? 'Delivery'
                              : 'Takeaway'}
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
                  <span className="font-semibold text-gray-700">Takeaway & Delivery</span>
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
