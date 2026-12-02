import React, { useState, useEffect, useMemo } from 'react';
import {
  Receipt,
  Search,
  Filter,
  Download,
  Plus,
  RefreshCw,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  CreditCard,
  Banknote,
  Smartphone,
  ChevronDown,
  Printer,
  Trash2,
  Eye,
  X,
  Share2,
  FileSpreadsheet,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import AdminNavbar from './AdminNavbar';
import { api } from '../services/api';
import { useSettings } from '../context/SettingsContext';

export default function ManageTransactions() {
  const { settings } = useSettings();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    todayRevenue: 0,
    completedCount: 0,
    pendingCount: 0,
    refundedCount: 0,
    totalCount: 0,
    averageOrderValue: 0,
    paymentBreakdown: { UPI: 0, Cash: 0, Card: 0, NetBanking: 0, Counter: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | Completed | Pending | Refunded
  const [methodFilter, setMethodFilter] = useState('all'); // all | UPI | Cash | Card | NetBanking | Counter
  const [dateFilter, setDateFilter] = useState('all'); // all | today | yesterday | week | month

  // Modals
  const [selectedTxn, setSelectedTxn] = useState(null); // Receipt view
  const [manualModalOpen, setManualModalOpen] = useState(false); // Manual entry
  const [statusModalTxn, setStatusModalTxn] = useState(null); // Status change modal

  // Manual Transaction Form
  const [manualForm, setManualForm] = useState({
    customerName: '',
    customerPhone: '',
    tableNumber: '1',
    orderType: 'dine_in',
    itemsDescription: 'Food & Dining Service',
    grandTotal: '',
    paymentMethod: 'UPI',
    paymentStatus: 'Completed',
    notes: 'Direct counter settlement'
  });

  const loadData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    try {
      const [list, metrics] = await Promise.all([
        api.getTransactions(),
        api.getTransactionStats()
      ]);
      setTransactions(list);
      if (metrics) setStats(metrics);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          t.transactionId?.toLowerCase().includes(q) ||
          t.orderId?.toLowerCase().includes(q) ||
          t.customerName?.toLowerCase().includes(q) ||
          t.customerPhone?.toLowerCase().includes(q) ||
          String(t.tableNumber).includes(q) ||
          t.referenceId?.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }

      // Status
      if (statusFilter !== 'all') {
        if (t.paymentStatus?.toLowerCase() !== statusFilter.toLowerCase()) {
          return false;
        }
      }

      // Payment Method
      if (methodFilter !== 'all') {
        if (t.paymentMethod?.toLowerCase() !== methodFilter.toLowerCase()) {
          return false;
        }
      }

      // Date Filter
      if (dateFilter !== 'all') {
        const txnDate = new Date(t.createdAt);
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (dateFilter === 'today') {
          if (txnDate < startOfToday) return false;
        } else if (dateFilter === 'yesterday') {
          const startOfYesterday = new Date(startOfToday);
          startOfYesterday.setDate(startOfYesterday.getDate() - 1);
          if (txnDate < startOfYesterday || txnDate >= startOfToday) return false;
        } else if (dateFilter === 'week') {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (txnDate < sevenDaysAgo) return false;
        } else if (dateFilter === 'month') {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          if (txnDate < startOfMonth) return false;
        }
      }

      return true;
    });
  }, [transactions, searchQuery, statusFilter, methodFilter, dateFilter]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert('No transactions to export.');
      return;
    }

    const headers = [
      'Transaction ID',
      'Order ID',
      'Date & Time',
      'Customer Name',
      'Customer Phone',
      'Table No',
      'Order Type',
      'Payment Method',
      'Payment Status',
      'Subtotal (INR)',
      'Tax (INR)',
      'Grand Total (INR)',
      'Reference ID'
    ];

    const rows = filteredTransactions.map((t) => [
      `"${t.transactionId || ''}"`,
      `"${t.orderId || ''}"`,
      `"${new Date(t.createdAt).toLocaleString()}"`,
      `"${t.customerName || 'Guest'}"`,
      `"${t.customerPhone || ''}"`,
      `"${t.tableNumber || ''}"`,
      `"${t.orderType || 'dine_in'}"`,
      `"${t.paymentMethod || 'UPI'}"`,
      `"${t.paymentStatus || 'Completed'}"`,
      t.subTotal || t.grandTotal || 0,
      t.taxAmount || 0,
      t.grandTotal || 0,
      `"${t.referenceId || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `GourmetFeast-Transactions-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Create Manual Transaction
  const handleCreateManual = async (e) => {
    e.preventDefault();
    if (!manualForm.grandTotal || Number(manualForm.grandTotal) <= 0) {
      alert('Please enter a valid bill amount.');
      return;
    }

    try {
      const amount = Number(manualForm.grandTotal);
      const taxRate = settings?.taxRate || 5;
      const taxAmount = Math.round((amount * taxRate) / (100 + taxRate));
      const subTotal = amount - taxAmount;

      const newTxn = await api.createTransaction({
        customerName: manualForm.customerName.trim() || 'Walk-in Diner',
        customerPhone: manualForm.customerPhone.trim(),
        tableNumber: manualForm.tableNumber || '1',
        orderType: manualForm.orderType,
        items: [
          {
            id: 'manual-1',
            name: manualForm.itemsDescription || 'Dining Bill Settlement',
            price: amount,
            quantity: 1,
            isVeg: true
          }
        ],
        subTotal,
        taxAmount,
        serviceCharge: 0,
        discount: 0,
        grandTotal: amount,
        paymentMethod: manualForm.paymentMethod,
        paymentStatus: manualForm.paymentStatus,
        notes: manualForm.notes || 'Recorded via Admin Console',
        settledBy: 'Admin Cashier'
      });

      setManualModalOpen(false);
      setManualForm({
        customerName: '',
        customerPhone: '',
        tableNumber: '1',
        orderType: 'dine_in',
        itemsDescription: 'Food & Dining Service',
        grandTotal: '',
        paymentMethod: 'UPI',
        paymentStatus: 'Completed',
        notes: 'Direct counter settlement'
      });
      loadData();
    } catch (err) {
      alert('Error creating transaction: ' + err.message);
    }
  };

  // Update Status
  const handleUpdateStatus = async (txnId, newStatus) => {
    try {
      await api.updateTransactionStatus(txnId, newStatus);
      setStatusModalTxn(null);
      loadData();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  // Delete Transaction
  const handleDeleteTxn = async (txnId) => {
    if (!window.confirm(`Are you sure you want to delete transaction record ${txnId}?`)) return;
    try {
      await api.deleteTransaction(txnId);
      loadData();
    } catch (err) {
      alert('Failed to delete transaction: ' + err.message);
    }
  };

  // Helper payment badge style
  const getMethodBadge = (method) => {
    switch (method?.toUpperCase()) {
      case 'UPI':
        return {
          bg: 'bg-purple-50 text-purple-700 border-purple-200',
          icon: Smartphone
        };
      case 'CASH':
      case 'COUNTER':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: Banknote
        };
      case 'CARD':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: CreditCard
        };
      default:
        return {
          bg: 'bg-gray-50 text-gray-700 border-gray-200',
          icon: Receipt
        };
    }
  };

  // Helper status badge style
  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: CheckCircle2,
          label: 'Completed'
        };
      case 'pending':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: Clock,
          label: 'Pending'
        };
      case 'refunded':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: XCircle,
          label: 'Refunded'
        };
      default:
        return {
          bg: 'bg-gray-50 text-gray-600 border-gray-200',
          icon: AlertCircle,
          label: status || 'Unknown'
        };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 lg:pl-64">
      <AdminNavbar title="Financial Transactions" badge="Payment Ledger" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">

        {/* Header Title & Top Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2 tracking-tight">
              <Receipt className="w-6 h-6 text-brand-600" />
              <span>Transaction & Payment History</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Live database audit ledger of all UPI, Cash & Card settlements across tables.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="p-2.5 sm:px-3.5 sm:py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-bold text-xs flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
              title="Refresh ledger"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-brand-600' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-bold text-xs flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setManualModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/25 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Record Settlement</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          {/* Total Revenue */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                Total Revenue
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              ₹{(stats.totalRevenue || 0).toLocaleString()}
            </p>
            <p className="text-[10px] sm:text-[11px] text-emerald-600 font-bold mt-1">
              ✓ {stats.completedCount || 0} completed settlements
            </p>
          </div>

          {/* Today's Collection */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                Today's Collection
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-amber-600 tracking-tight">
              ₹{(stats.todayRevenue || 0).toLocaleString()}
            </p>
            <p className="text-[10px] sm:text-[11px] text-gray-400 font-medium mt-1">
              Today's live cash register
            </p>
          </div>

          {/* Average Order Value */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                Avg Order Value
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              ₹{(stats.averageOrderValue || 0).toLocaleString()}
            </p>
            <p className="text-[10px] sm:text-[11px] text-gray-400 font-medium mt-1">
              Per dining guest average
            </p>
          </div>

          {/* Pending Settlements */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                Pending Bills
              </span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-rose-600 tracking-tight">
              {stats.pendingCount || 0}
            </p>
            <p className="text-[10px] sm:text-[11px] text-gray-400 font-medium mt-1">
              Awaiting cashier counter check
            </p>
          </div>

        </div>

        {/* Search & Multi-Filters Toolbar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Txn ID, Order ID, Table #, Customer or Phone..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-500 min-h-[42px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Date Quick Filter */}
            <div className="md:col-span-3">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-500 min-h-[42px]"
              >
                <option value="all">Date: All Time</option>
                <option value="today">Date: Today Only</option>
                <option value="yesterday">Date: Yesterday</option>
                <option value="week">Date: Last 7 Days</option>
                <option value="month">Date: This Month</option>
              </select>
            </div>

            {/* Payment Method Filter */}
            <div className="md:col-span-2">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-500 min-h-[42px]"
              >
                <option value="all">Mode: All Modes</option>
                <option value="UPI">UPI Payment</option>
                <option value="Cash">Cash Counter</option>
                <option value="Card">Card Swipe</option>
                <option value="NetBanking">NetBanking</option>
                <option value="Counter">Counter Pay</option>
              </select>
            </div>

            {/* Payment Status Filter */}
            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-500 min-h-[42px]"
              >
                <option value="all">Status: All Statuses</option>
                <option value="Completed">Completed / Paid</option>
                <option value="Pending">Pending</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>

          </div>

          {/* Quick Active Filter Badges Counter */}
          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
            <span className="font-semibold">
              Showing <strong className="text-gray-900">{filteredTransactions.length}</strong> of {transactions.length} recorded transactions
            </span>
            {(searchQuery || statusFilter !== 'all' || methodFilter !== 'all' || dateFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setMethodFilter('all');
                  setDateFilter('all');
                }}
                className="text-brand-600 font-bold hover:underline"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {/* Transactions Table / List Container */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          
          {loading ? (
            <div className="p-12 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-brand-500 animate-spin mx-auto" />
              <p className="text-xs font-bold text-gray-500">Loading live transaction ledger from database...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                <Receipt className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-gray-800 text-sm sm:text-base">No Transactions Found</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                {searchQuery || statusFilter !== 'all' || methodFilter !== 'all' || dateFilter !== 'all'
                  ? 'No records match your active search and filter criteria.'
                  : 'New customer orders and bill settlements will appear here automatically.'}
              </p>
              <button
                type="button"
                onClick={() => setManualModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-50 text-brand-600 font-bold text-xs hover:bg-brand-100"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Record a Settlement</span>
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/75 border-b border-gray-200 text-[11px] font-black text-gray-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Transaction / Order</th>
                      <th className="py-3.5 px-4">Date & Time</th>
                      <th className="py-3.5 px-4">Customer & Table</th>
                      <th className="py-3.5 px-4">Payment Mode</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Amount (₹)</th>
                      <th className="py-3.5 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {filteredTransactions.map((txn) => {
                      const MethodIcon = getMethodBadge(txn.paymentMethod).icon;
                      const methodBadge = getMethodBadge(txn.paymentMethod).bg;
                      const statusBadge = getStatusBadge(txn.paymentStatus);
                      const StatusIcon = statusBadge.icon;

                      return (
                        <tr key={txn.id || txn.transactionId} className="hover:bg-gray-50/60 transition-colors">
                          
                          {/* Txn / Order ID */}
                          <td className="py-3.5 px-4">
                            <span className="font-black text-gray-900 font-mono text-[11px] block">
                              {txn.transactionId || `#TXN-${txn.id}`}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono block">
                              Order: {txn.orderId || txn.id}
                            </span>
                          </td>

                          {/* Date & Time */}
                          <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                            <span className="font-semibold block text-[11px]">
                              {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(txn.createdAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </td>

                          {/* Customer & Table */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 font-black text-xs flex items-center justify-center shrink-0">
                                {txn.tableNumber || '1'}
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-gray-900 block truncate max-w-[140px]">
                                  {txn.customerName || 'Guest Diner'}
                                </span>
                                <span className="text-[10px] text-gray-400 font-mono">
                                  {txn.customerPhone || `Table #${txn.tableNumber || '1'}`}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Payment Method */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black border ${methodBadge}`}
                            >
                              <MethodIcon className="w-3 h-3" />
                              <span>{txn.paymentMethod || 'UPI'}</span>
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => setStatusModalTxn(txn)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black border ${statusBadge.bg} hover:opacity-85 transition-opacity cursor-pointer`}
                              title="Click to change payment status"
                            >
                              <StatusIcon className="w-3 h-3" />
                              <span>{statusBadge.label}</span>
                              <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                            </button>
                          </td>

                          {/* Grand Total */}
                          <td className="py-3.5 px-4 text-right">
                            <span className="font-black text-gray-900 text-sm">
                              ₹{(txn.grandTotal || 0).toLocaleString()}
                            </span>
                            {txn.taxAmount > 0 && (
                              <span className="text-[9px] text-gray-400 block">
                                incl. ₹{txn.taxAmount} GST
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedTxn(txn)}
                                className="p-1.5 rounded-lg text-gray-600 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                                title="View Tax Invoice & Receipt"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteTxn(txn.id || txn.transactionId)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Delete Record"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="block md:hidden divide-y divide-gray-100">
                {filteredTransactions.map((txn) => {
                  const MethodIcon = getMethodBadge(txn.paymentMethod).icon;
                  const methodBadge = getMethodBadge(txn.paymentMethod).bg;
                  const statusBadge = getStatusBadge(txn.paymentStatus);
                  const StatusIcon = statusBadge.icon;

                  return (
                    <div key={txn.id || txn.transactionId} className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-mono text-[11px] font-black text-gray-900">
                            {txn.transactionId || `#TXN-${txn.id}`}
                          </span>
                          <span className="text-[10px] text-gray-400 block font-mono">
                            Order: {txn.orderId || txn.id}
                          </span>
                        </div>
                        <span className="text-base font-black text-gray-900">
                          ₹{(txn.grandTotal || 0).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50/80 p-2.5 rounded-xl">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md text-[11px]">
                            Table #{txn.tableNumber || '1'}
                          </span>
                          <span className="font-bold text-gray-800 truncate max-w-[120px]">
                            {txn.customerName || 'Guest'}
                          </span>
                        </div>

                        <span className="text-[10px] text-gray-400">
                          {new Date(txn.createdAt).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black border ${methodBadge}`}>
                            <MethodIcon className="w-3 h-3" />
                            <span>{txn.paymentMethod || 'UPI'}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => setStatusModalTxn(txn)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black border ${statusBadge.bg}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusBadge.label}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedTxn(txn)}
                            className="px-3 py-1.5 rounded-lg bg-brand-50 text-brand-600 font-bold text-xs"
                          >
                            Invoice
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTxn(txn.id || txn.transactionId)}
                            className="p-1.5 text-gray-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>

      </div>

      {/* ======================================================== */}
      {/* MODAL 1: TAX INVOICE & RECEIPT MODAL                     */}
      {/* ======================================================== */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-brand-600" />
                <h3 className="font-black text-sm sm:text-base text-gray-900">
                  Dining Tax Invoice
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTxn(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Receipt Body */}
            <div className="p-5 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs" id="printable-receipt">
              
              {/* Restaurant Branding */}
              <div className="text-center pb-3 border-b border-dashed border-gray-200">
                <h4 className="text-base font-black text-gray-900 uppercase tracking-tight">
                  {settings?.shopName || 'Gourmet Feast'}
                </h4>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {settings?.address || '124 Park Avenue, Food Street, City Center'}
                </p>
                <p className="text-[10px] text-gray-400">
                  Tel: +{settings?.whatsappNumber || '919498501925'}
                </p>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-2 text-[11px] py-1 border-b border-dashed border-gray-200">
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Transaction ID</span>
                  <span className="font-mono font-bold text-gray-900">{selectedTxn.transactionId}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Date & Time</span>
                  <span className="font-medium text-gray-900">{new Date(selectedTxn.createdAt).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Table / Order</span>
                  <span className="font-bold text-gray-900">Table #{selectedTxn.tableNumber} ({selectedTxn.orderType || 'Dine-In'})</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Customer</span>
                  <span className="font-bold text-gray-900">{selectedTxn.customerName || 'Guest Diner'}</span>
                </div>
                {selectedTxn.customerAddress && (
                  <div className="col-span-2 pt-1">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold">Delivery / Order Address</span>
                    <span className="font-semibold text-gray-800">{selectedTxn.customerAddress}</span>
                  </div>
                )}
              </div>

              {/* Itemized Table */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-black text-gray-400 tracking-wider">Itemized Breakdown</span>
                <div className="space-y-1.5 divide-y divide-gray-50">
                  {Array.isArray(selectedTxn.items) && selectedTxn.items.length > 0 ? (
                    selectedTxn.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between pt-1">
                        <div>
                          <span className="font-bold text-gray-800">{item.name}</span>
                          <span className="text-gray-400 text-[10px] ml-1.5 font-mono">x{item.quantity}</span>
                        </div>
                        <span className="font-mono font-bold text-gray-900">
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-gray-800">Dining & Food Service</span>
                      <span className="font-mono font-bold text-gray-900">₹{selectedTxn.grandTotal}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary Calculations */}
              <div className="pt-3 border-t border-dashed border-gray-200 space-y-1.5 text-[11px]">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-mono">₹{(selectedTxn.subTotal || selectedTxn.grandTotal).toLocaleString()}</span>
                </div>
                {selectedTxn.taxAmount > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>GST Tax ({settings?.taxRate || 5}%)</span>
                    <span className="font-mono">₹{selectedTxn.taxAmount}</span>
                  </div>
                )}
                {selectedTxn.serviceCharge > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>Service Charge</span>
                    <span className="font-mono">₹{selectedTxn.serviceCharge}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-200">
                  <span>Grand Total Paid</span>
                  <span className="text-emerald-600 font-mono">₹{(selectedTxn.grandTotal || 0).toLocaleString()}</span>
                </div>
              </div>

              {/* Payment Details */}
              <div className="p-3 bg-gray-50 rounded-2xl flex items-center justify-between text-[11px]">
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Payment Method</span>
                  <span className="font-bold text-gray-800">{selectedTxn.paymentMethod || 'UPI'}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[9px] uppercase font-bold">Settlement Status</span>
                  <span className="font-bold text-emerald-600">✓ {selectedTxn.paymentStatus || 'Completed'}</span>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-800 font-bold text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTxn(null)}
                className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: MANUAL TRANSACTION SETTLEMENT                   */}
      {/* ======================================================== */}
      {manualModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-brand-600" />
                <h3 className="font-black text-sm sm:text-base text-gray-900">
                  Record Bill / Manual Settlement
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateManual} className="p-5 sm:p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={manualForm.customerName}
                    onChange={(e) => setManualForm({ ...manualForm, customerName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 min-h-[40px]"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Customer Phone</label>
                  <input
                    type="text"
                    value={manualForm.customerPhone}
                    onChange={(e) => setManualForm({ ...manualForm, customerPhone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 min-h-[40px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Table #</label>
                  <input
                    type="text"
                    value={manualForm.tableNumber}
                    onChange={(e) => setManualForm({ ...manualForm, tableNumber: e.target.value })}
                    placeholder="12"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 font-bold text-center min-h-[40px]"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Order Type</label>
                  <select
                    value={manualForm.orderType}
                    onChange={(e) => setManualForm({ ...manualForm, orderType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 min-h-[40px]"
                  >
                    <option value="dine_in">Dine-In</option>
                    <option value="takeaway">Takeaway</option>
                    <option value="delivery">Delivery</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Bill Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={manualForm.grandTotal}
                    onChange={(e) => setManualForm({ ...manualForm, grandTotal: e.target.value })}
                    placeholder="650"
                    className="w-full px-3 py-2 rounded-xl border border-brand-300 focus:outline-none focus:border-brand-500 font-black text-sm text-brand-600 min-h-[40px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Payment Method</label>
                  <select
                    value={manualForm.paymentMethod}
                    onChange={(e) => setManualForm({ ...manualForm, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 min-h-[40px]"
                  >
                    <option value="UPI">UPI Payment</option>
                    <option value="Cash">Cash at Counter</option>
                    <option value="Card">Credit/Debit Card</option>
                    <option value="NetBanking">NetBanking</option>
                    <option value="WhatsApp Pay">WhatsApp Pay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-bold mb-1">Payment Status</label>
                  <select
                    value={manualForm.paymentStatus}
                    onChange={(e) => setManualForm({ ...manualForm, paymentStatus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 min-h-[40px]"
                  >
                    <option value="Completed">Completed (Paid)</option>
                    <option value="Pending">Pending (Unpaid)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Items / Notes</label>
                <input
                  type="text"
                  value={manualForm.itemsDescription}
                  onChange={(e) => setManualForm({ ...manualForm, itemsDescription: e.target.value })}
                  placeholder="e.g. 2x Truffle Pizza, 1x Hazelnut Shake"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-500 min-h-[40px]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setManualModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black text-xs shadow-md shadow-brand-500/25"
                >
                  Record Settlement
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: QUICK STATUS CHANGE MODAL                       */}
      {/* ======================================================== */}
      {statusModalTxn && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl max-w-xs w-full shadow-2xl border border-gray-100 p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div>
              <h3 className="font-black text-sm text-gray-900">Change Payment Status</h3>
              <p className="text-[11px] text-gray-500 mt-0.5 font-mono">
                {statusModalTxn.transactionId}
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleUpdateStatus(statusModalTxn.id || statusModalTxn.transactionId, 'Completed')}
                className="w-full py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-emerald-100"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Mark as Completed (Paid)</span>
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus(statusModalTxn.id || statusModalTxn.transactionId, 'Pending')}
                className="w-full py-2.5 px-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-amber-100"
              >
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Mark as Pending</span>
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus(statusModalTxn.id || statusModalTxn.transactionId, 'Refunded')}
                className="w-full py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-rose-100"
              >
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Mark as Refunded</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStatusModalTxn(null)}
              className="w-full py-2 text-center text-xs text-gray-400 hover:text-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
