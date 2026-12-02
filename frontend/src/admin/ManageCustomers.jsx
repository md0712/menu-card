import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  Mail,
  Receipt,
  Calendar,
  DollarSign,
  ShoppingBag,
  ExternalLink,
  MessageCircle,
  X,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  UserCheck,
  Sparkles,
  Utensils
} from 'lucide-react';
import { api } from '../services/api';
import AdminNavbar from './AdminNavbar';
import { printCustomerBill } from '../utils/billPrinter';

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'repeat', 'single'

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // New Customer Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    loadData();
    api.getSettings().then((s) => s && setSettings(s)).catch(() => {});
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [custList, ordList] = await Promise.all([
        api.getCustomers(),
        api.getOrders()
      ]);
      setCustomers(custList);
      setOrders(ordList);
    } catch (err) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  }

  // Filter customers by search (Phone, Name, Email) and Filter Type
  const filteredCustomers = customers.filter((cust) => {
    const q = searchQuery.toLowerCase().trim();
    const cleanQ = q.replace(/\D/g, '');
    const cleanPhone = (cust.phone || '').replace(/\D/g, '');

    const matchesName = (cust.name || '').toLowerCase().includes(q);
    const matchesEmail = (cust.email || '').toLowerCase().includes(q);
    const matchesPhone = cleanQ ? cleanPhone.includes(cleanQ) : false;
    const matchesSearch = !q || matchesName || matchesEmail || matchesPhone;

    if (!matchesSearch) return false;

    if (filterType === 'repeat') return cust.totalOrders > 1;
    if (filterType === 'single') return cust.totalOrders === 1;
    return true;
  });

  // Calculate Metrics
  const totalCustomers = customers.length;
  const totalOrdersCount = customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0);
  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const avgOrderValue = totalOrdersCount > 0 ? (totalRevenue / totalOrdersCount).toFixed(0) : 0;

  // Handle Add Customer Form Submit
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!formData.name.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile/WhatsApp number.');
      return;
    }

    try {
      await api.addCustomer({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        notes: formData.notes.trim()
      });

      setFormSuccess('Customer details added successfully!');
      setFormData({ name: '', phone: '', email: '', notes: '' });
      await loadData();
      setTimeout(() => {
        setIsAddModalOpen(false);
        setFormSuccess('');
      }, 1200);
    } catch (err) {
      setFormError('Failed to save customer. Please try again.');
    }
  };

  // Open Order History for Customer
  const handleOpenHistory = (cust) => {
    // Collect all orders matching customer's phone number or name
    const cleanPhone = (cust.phone || '').replace(/\D/g, '');
    const custOrders = orders.filter((o) => {
      const oPhone = (o.customerPhone || '').replace(/\D/g, '');
      const matchesPhone = cleanPhone && oPhone && (oPhone.includes(cleanPhone) || cleanPhone.includes(oPhone));
      const matchesName = cust.name && o.customerName && o.customerName.toLowerCase() === cust.name.toLowerCase();
      return matchesPhone || matchesName;
    });

    setSelectedCustomer({
      ...cust,
      historyOrders: custOrders.length > 0 ? custOrders : (cust.orders || [])
    });
    setIsHistoryModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20 lg:pl-64">
      <AdminNavbar title="Customer & User Details" badge={`${customers.length} Diners`} />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
        {/* Top Header & Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-gray-100 shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse"></span>
              <span className="text-[11px] font-black uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                Customer Relationship Manager (CRM)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Customer Accounts & History
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              View registered users, track past orders by phone number, and manage customer records.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-black text-xs px-5 py-3 rounded-2xl shadow-md shadow-brand-500/25 transition-all self-start sm:self-auto min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer Details</span>
          </button>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">
                Total Diners
              </span>
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">{totalCustomers}</h3>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">Phone & email registered</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">
                Orders Placed
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">{totalOrdersCount}</h3>
            <p className="text-[10px] text-blue-600 font-medium mt-0.5">Lifetime orders</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">
                Customer Sales
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">₹{totalRevenue.toFixed(0)}</h3>
            <p className="text-[10px] text-emerald-600 font-medium mt-0.5">Total spent</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-wider">
                Avg. Order Value
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">₹{avgOrderValue}</h3>
            <p className="text-[10px] text-amber-600 font-medium mt-0.5">Per dining session</p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customer by mobile number (e.g. 98765...), name, or email..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs font-bold">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterType === 'all'
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Diners ({customers.length})
            </button>
            <button
              onClick={() => setFilterType('repeat')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterType === 'repeat'
                  ? 'bg-brand-500 text-white'
                  : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
              }`}
            >
              Repeat (2+ Orders) ({customers.filter((c) => c.totalOrders > 1).length})
            </button>
            <button
              onClick={() => setFilterType('single')}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap min-h-[36px] ${
                filterType === 'single'
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Single Visit ({customers.filter((c) => c.totalOrders === 1).length})
            </button>
          </div>
        </div>

        {/* Customer Cards & Table */}
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs font-bold text-gray-400">Loading customer records & orders...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xs space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base font-black text-gray-900">No Customers Found</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              {searchQuery
                ? `No diner matches "${searchQuery}". Check the phone number or name.`
                : 'No customers recorded yet. Add customer details or let diners place orders from their table.'}
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20"
            >
              <Plus className="w-4 h-4" /> Add First Customer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCustomers.map((cust) => {
              const cleanPhone = (cust.phone || '').replace(/\D/g, '');
              const waLink = cleanPhone ? `https://wa.me/91${cleanPhone.slice(-10)}` : null;

              return (
                <div
                  key={cust.id}
                  className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs hover:border-brand-200 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div>
                    {/* Top Row: Avatar & Order Badge */}
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-amber-500 text-white flex items-center justify-center font-black text-sm shadow-sm">
                          {cust.name ? cust.name.charAt(0).toUpperCase() : <Phone className="w-4 h-4" />}
                        </div>
                        <div>
                          <h3 className="font-black text-gray-900 text-sm sm:text-base leading-tight">
                            {cust.name || cust.phone || 'Mobile Customer'}
                          </h3>
                          <span className="text-[10px] text-gray-400 font-bold">
                            {cust.source || 'Customer'}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                          cust.totalOrders > 1
                            ? 'bg-brand-50 text-brand-700 border border-brand-200'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {cust.totalOrders} {cust.totalOrders === 1 ? 'Order' : 'Orders'}
                      </span>
                    </div>

                    {/* Contact Info */}
                    <div className="mt-3.5 space-y-2 text-xs">
                      {cust.phone ? (
                        <div className="flex items-center justify-between text-gray-600 bg-gray-50/80 px-3 py-2 rounded-xl">
                          <span className="flex items-center gap-2 font-mono font-bold text-gray-900">
                            <Phone className="w-3.5 h-3.5 text-brand-500" />
                            {cust.phone}
                          </span>
                          {waLink && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-600 hover:text-emerald-700 font-bold text-[11px] flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100"
                            >
                              <MessageCircle className="w-3 h-3" /> WhatsApp
                            </a>
                          )}
                        </div>
                      ) : (
                        <div className="text-[11px] text-gray-400 italic">No phone number recorded</div>
                      )}

                      {cust.email && (
                        <div className="flex items-center gap-2 text-gray-500 px-1 truncate">
                          <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate">{cust.email}</span>
                        </div>
                      )}

                      {cust.notes && (
                        <div className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded-xl border border-amber-100/60 font-medium">
                          Note: {cust.notes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Financial Stats & History Action */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase">
                        Total Spent
                      </span>
                      <span className="text-base font-black text-gray-900">
                        ₹{cust.totalSpent || 0}
                      </span>
                    </div>

                    <button
                      onClick={() => handleOpenHistory(cust)}
                      className="flex items-center gap-1.5 bg-gray-900 hover:bg-black text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      <Receipt className="w-3.5 h-3.5 text-brand-400" />
                      <span>Order History</span>
                      <ChevronRight className="w-3 h-3 text-gray-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ============================================================== */}
      {/* MODAL 1: ADD CUSTOMER DETAILS */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setIsAddModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 z-10 space-y-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-gray-900">Add Customer Details</h3>
                  <p className="text-[11px] text-gray-400">Save diner information into database</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleAddCustomer} className="space-y-4 text-xs font-bold">
              <div>
                <label className="text-gray-700 block mb-1.5">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white text-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-gray-700 block mb-1.5">Mobile / WhatsApp Number *</label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-200 bg-gray-100 text-gray-600 text-xs font-bold">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-r-xl focus:outline-none focus:border-brand-500 focus:bg-white text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-700 block mb-1.5">Email ID (Optional)</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="rahul@example.com"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white text-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-gray-700 block mb-1.5">Diner Preferences / Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Prefers low spice, VIP regular customer, Table #4"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white text-xs font-semibold resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black shadow-md shadow-brand-500/20"
                >
                  Save Customer Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: CUSTOMER ORDER HISTORY BY PHONE NUMBER / NAME */}
      {/* ============================================================== */}
      {isHistoryModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setIsHistoryModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 z-10 animate-in fade-in duration-150">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-amber-500 text-white flex items-center justify-center font-black text-base shadow-sm">
                  {selectedCustomer.name ? selectedCustomer.name.charAt(0).toUpperCase() : <Phone className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-black text-lg text-gray-900 leading-tight">
                    {selectedCustomer.name || selectedCustomer.phone || 'Mobile Customer'}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500 font-medium">
                    <span className="font-mono font-bold text-gray-800">
                      {selectedCustomer.phone || 'No phone'}
                    </span>
                    <span>•</span>
                    <span className="text-brand-600 font-bold">
                      {selectedCustomer.historyOrders?.length || 0} Orders Total
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Order List */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {(!selectedCustomer.historyOrders || selectedCustomer.historyOrders.length === 0) ? (
                <div className="py-12 text-center text-gray-400 space-y-2">
                  <Receipt className="w-10 h-10 mx-auto opacity-40 text-brand-500" />
                  <p className="text-xs font-bold">No orders linked to this customer yet.</p>
                  <p className="text-[11px]">Orders placed with this phone number will appear here automatically.</p>
                </div>
              ) : (
                selectedCustomer.historyOrders.map((order) => {
                  const orderId = order.orderId || order.id;
                  const dateStr = order.orderDateTime || (order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : 'Recent');

                  return (
                    <div
                      key={orderId}
                      className="bg-gray-50/90 rounded-2xl p-4 sm:p-5 border border-gray-200/70 space-y-3"
                    >
                      {/* Order Title & Status */}
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-gray-900">#{orderId}</span>
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-gray-200 text-gray-800">
                            {order.orderType === 'dine_in'
                              ? `Table ${order.tableNumber}`
                              : order.orderType === 'delivery'
                              ? 'Delivery'
                              : 'Takeaway'}
                          </span>
                        </div>
                      {order.customerAddress && (
                        <p className="text-[11px] text-gray-600 bg-white px-2.5 py-1.5 rounded-lg border border-gray-200/70">
                          <b>Address:</b> {order.customerAddress}
                        </p>
                      )}

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                              order.status === 'pending'
                                ? 'bg-amber-100 text-amber-800 animate-pulse'
                                : order.status === 'preparing'
                                ? 'bg-blue-100 text-blue-800'
                                : order.status === 'ready'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            ● {order.status}
                          </span>

                          <button
                            onClick={() => printCustomerBill(order, settings)}
                            className="p-1.5 text-gray-500 hover:text-brand-600 hover:bg-white rounded-lg border border-gray-200 transition-all"
                            title="Print Customer POS Receipt"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Items Ordered */}
                      <div className="bg-white rounded-xl p-3 border border-gray-200/60 divide-y divide-gray-100 text-xs">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="py-1.5 flex items-center justify-between first:pt-0 last:pb-0">
                            <span className="font-bold text-gray-800">
                              {item.quantity}x {item.name}
                            </span>
                            <span className="font-bold text-gray-900">
                              ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(0)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Footer: Date & Total */}
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {dateStr}
                        </span>
                        <div className="text-right">
                          <span className="text-[10px] text-gray-400 uppercase font-bold mr-1.5">Net Total:</span>
                          <span className="text-sm font-black text-brand-600">
                            ₹{order.grandTotal || order.subTotal}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/50 rounded-b-3xl">
              <span className="text-xs font-bold text-gray-500">
                Lifetime Value: <b className="text-gray-900">₹{selectedCustomer.totalSpent || 0}</b>
              </span>
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-black"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
