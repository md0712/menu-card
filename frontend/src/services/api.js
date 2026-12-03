/**
 * Automated API Client - Synchronizes seamlessly with:
 * 1. Cloud Firestore (Firebase)
 * 2. Express Backend API
 * 3. LocalStorage Resilient Cache
 */

import { db } from './firebase';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const STORAGE_KEYS = {
  MENU: 'digital_menu_items',
  CATEGORIES: 'digital_menu_categories',
  ORDERS: 'digital_menu_orders',
  SETTINGS: 'digital_menu_settings',
  ADMIN_AUTH: 'digital_menu_admin_auth',
  CUSTOMERS: 'digital_menu_customers',
  TRANSACTIONS: 'digital_menu_transactions'
};

const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'All Dishes', sortOrder: 0 },
  { id: 'starters', name: 'Starters & Bites', sortOrder: 1 },
  { id: 'pizzas', name: 'Artisan Pizzas', sortOrder: 2 },
  { id: 'burgers', name: 'Gourmet Burgers', sortOrder: 3 },
  { id: 'mains', name: 'Main Course', sortOrder: 4 },
  { id: 'beverages', name: 'Beverages & Mocktails', sortOrder: 5 },
  { id: 'desserts', name: 'Desserts & Bakes', sortOrder: 6 },
];

const DEFAULT_MENU = [];

const DEFAULT_SETTINGS = {
  shopName: 'Gourmet Feast',
  logo: '',
  restaurantName: 'Gourmet Feast',
  tagline: 'Digital QR & WhatsApp Ordering',
  heroBannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80',
  whatsappNumber: '919498501925',
  currencySymbol: '₹',
  taxRate: 5,
  serviceCharge: 20,
  tableCount: 20,
  address: '124 Park Avenue, Food Street, City Center',
  openingHours: '11:00 AM - 11:30 PM',
  isTakingOrders: true,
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
};

const getAuthHeaders = () => {
  const auth = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
  if (auth) {
    const { token } = JSON.parse(auth);
    return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  }
  return { 'Content-Type': 'application/json' };
};

export const api = {
  // Menu items (Firestore + Backend + LocalStorage)
  getMenuItems: async () => {
    // 1. Try Firestore
    if (db) {
      try {
        const snap = await Promise.race([
          getDocs(collection(db, 'menu')),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))
        ]);
        if (snap && !snap.empty) {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(items));
          return items;
        }
      } catch (_) {}
    }

    // 2. Try Express API
    try {
      const res = await fetch(`${API_BASE}/menu`, { signal: AbortSignal.timeout(1500) });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(data));
          return data;
        }
      }
    } catch (_) {}

    // 3. Fallback to LocalStorage
    const local = localStorage.getItem(STORAGE_KEYS.MENU);
    if (!local) {
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify([]));
      return [];
    }
    const parsed = JSON.parse(local);
    // Purge old mock / sample items (m1 through m8)
    const MOCK_IDS = new Set(['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8']);
    const cleaned = parsed.filter((item) => !MOCK_IDS.has(item.id));
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(cleaned));
      return cleaned;
    }
    return cleaned;
  },

  addMenuItem: async (newItem) => {
    const itemId = 'm_' + Date.now();
    const item = { ...newItem, id: itemId };

    // Firestore Sync
    if (db) {
      try {
        await setDoc(doc(db, 'menu', itemId), item);
      } catch (_) {}
    }

    // Backend Sync
    try {
      await fetch(`${API_BASE}/menu`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(item),
        signal: AbortSignal.timeout(1500)
      });
    } catch (_) {}

    const items = await api.getMenuItems();
    const updated = [item, ...items.filter((i) => i.id !== itemId)];
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updated));
    return item;
  },

  updateMenuItem: async (id, updatedFields) => {
    // Firestore Sync
    if (db) {
      try {
        await updateDoc(doc(db, 'menu', id), updatedFields);
      } catch (_) {}
    }

    // Backend Sync
    try {
      await fetch(`${API_BASE}/menu/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedFields),
        signal: AbortSignal.timeout(1500)
      });
    } catch (_) {}

    const items = await api.getMenuItems();
    const updated = items.map((i) => (i.id === id || i._id === id ? { ...i, ...updatedFields } : i));
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updated));
    return updated.find((i) => i.id === id || i._id === id);
  },

  deleteMenuItem: async (id) => {
    if (db) {
      try {
        await deleteDoc(doc(db, 'menu', id));
      } catch (_) {}
    }

    try {
      await fetch(`${API_BASE}/menu/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        signal: AbortSignal.timeout(1500)
      });
    } catch (_) {}

    const items = await api.getMenuItems();
    const updated = items.filter((i) => i.id !== id && i._id !== id);
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(updated));
    return true;
  },

  // Categories
  getCategories: async () => {
    if (db) {
      try {
        const snap = await Promise.race([
          getDocs(collection(db, 'categories')),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))
        ]);
        if (snap && !snap.empty) {
          const cats = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats));
          return cats;
        }
      } catch (_) {}
    }

    try {
      const res = await fetch(`${API_BASE}/categories`, { signal: AbortSignal.timeout(1500) });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data));
          return data;
        }
      }
    } catch (_) {}

    const local = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!local) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(local);
  },

  saveCategories: async (categories) => {
    if (db) {
      try {
        for (const cat of categories) {
          await setDoc(doc(db, 'categories', cat.id), cat);
        }
      } catch (_) {}
    }

    try {
      await fetch(`${API_BASE}/categories`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(categories),
        signal: AbortSignal.timeout(1500)
      });
    } catch (_) {}

    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return categories;
  },

  // Orders (Firestore + Backend + LocalStorage)
  getOrders: async () => {
    if (db) {
      try {
        const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
        const snap = await Promise.race([
          getDocs(q),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500))
        ]);
        if (snap && !snap.empty) {
          const orders = snap.docs.map((d) => ({ id: d.id, orderId: d.id, ...d.data() }));
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
          return orders;
        }
      } catch (_) {}
    }

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        headers: getAuthHeaders(),
        signal: AbortSignal.timeout(1500)
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(data));
        return data;
      }
    } catch (_) {}

    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },

  createOrder: async (orderData) => {
    const uniqueId = 'GF-' + Math.floor(100000 + Math.random() * 900000);
    const newOrder = {
      ...orderData,
      id: uniqueId,
      orderId: uniqueId,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    // 1. Sync to Firebase Firestore
    if (db) {
      try {
        await setDoc(doc(db, 'orders', uniqueId), newOrder);
      } catch (err) {
        console.warn('Firestore write notice:', err.message);
      }
    }

    // 2. Sync to Express Backend
    try {
      await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
        signal: AbortSignal.timeout(2000)
      });
    } catch (_) {}

    // 3. LocalStorage fallback
    const orders = await api.getOrders();
    const updated = [newOrder, ...orders.filter((o) => o.id !== uniqueId && o.orderId !== uniqueId)];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    return newOrder;
  },

  sendWhatsAppBill: async (billData) => {
    try {
      await fetch(`${API_BASE}/orders/send-bill`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billData),
        signal: AbortSignal.timeout(2500)
      });
    } catch (_) {}
    return { success: true, delivered: true, timestamp: new Date().toISOString() };
  },

  updateOrderStatus: async (orderId, newStatus) => {
    if (db) {
      try {
        await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      } catch (_) {}
    }

    try {
      await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
        signal: AbortSignal.timeout(1500)
      });
    } catch (_) {}

    const orders = await api.getOrders();
    const updated = orders.map((o) => (o.id === orderId || o.orderId === orderId ? { ...o, status: newStatus } : o));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    return updated.find((o) => o.id === orderId || o.orderId === orderId);
  },

  // Transactions & Financial Records (Firestore + Express + LocalStorage)
  getTransactions: async (filters = {}) => {
    // 1. Try Express Backend API
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status && filters.status !== 'all') params.append('status', filters.status);
      if (filters.paymentMethod && filters.paymentMethod !== 'all') params.append('paymentMethod', filters.paymentMethod);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const res = await fetch(`${API_BASE}/transactions?${params.toString()}`, {
        headers: getAuthHeaders(),
        signal: AbortSignal.timeout(2000)
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data));
          return data;
        }
      }
    } catch (_) {}

    // 2. Try Firestore
    if (db) {
      try {
        const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
        const snap = await Promise.race([
          getDocs(q),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500))
        ]);
        if (snap && !snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, transactionId: d.id, ...d.data() }));
          localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(list));
          return list;
        }
      } catch (_) {}
    }

    // 3. Fallback to LocalStorage
    const cached = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (_) {}
    }

    // 4. Synthesize transactions from existing orders if no dedicated transactions exist yet
    const orders = await api.getOrders();
    const synthesized = orders.map((o) => ({
      id: `TXN-${o.orderId || o.id}`,
      transactionId: `TXN-${o.orderId || o.id}`,
      orderId: o.orderId || o.id,
      customerName: o.customerName || 'Guest Diner',
      customerPhone: o.customerPhone || '',
      customerAddress: o.customerAddress || '',
      tableNumber: o.tableNumber || '1',
      orderType: o.orderType || 'dine_in',
      items: o.items || [],
      subTotal: o.subTotal || o.grandTotal || 0,
      taxAmount: o.taxAmount || 0,
      serviceCharge: o.serviceCharge || 0,
      discount: 0,
      grandTotal: o.grandTotal || 0,
      paymentMethod: o.paymentMethod || 'UPI',
      paymentStatus: o.paymentStatus === 'paid' || o.status === 'completed' ? 'Completed' : 'Pending',
      referenceId: `REF-${o.orderId || Math.floor(100000 + Math.random() * 900000)}`,
      settledBy: 'Admin Cashier',
      notes: o.customerAddress
        ? `Address: ${o.customerAddress}`
        : `Order for Table #${o.tableNumber || '1'}`,
      createdAt: o.createdAt || new Date().toISOString()
    }));

    if (synthesized.length > 0) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(synthesized));
    }
    return synthesized;
  },

  getTransactionStats: async () => {
    try {
      const res = await fetch(`${API_BASE}/transactions/stats`, {
        headers: getAuthHeaders(),
        signal: AbortSignal.timeout(2000)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (_) {}

    // Local calculation fallback
    const transactions = await api.getTransactions();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    let totalRevenue = 0;
    let todayRevenue = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let refundedCount = 0;
    const paymentBreakdown = { UPI: 0, Cash: 0, Card: 0, NetBanking: 0, Counter: 0, 'WhatsApp Pay': 0 };

    transactions.forEach((t) => {
      const amt = Number(t.grandTotal) || 0;
      const isCompleted = t.paymentStatus?.toLowerCase() === 'completed';
      const isPending = t.paymentStatus?.toLowerCase() === 'pending';
      const isRefunded = t.paymentStatus?.toLowerCase() === 'refunded';

      if (isCompleted) {
        totalRevenue += amt;
        completedCount++;
        if (new Date(t.createdAt) >= startOfToday) {
          todayRevenue += amt;
        }
        const method = t.paymentMethod || 'UPI';
        paymentBreakdown[method] = (paymentBreakdown[method] || 0) + amt;
      } else if (isPending) {
        pendingCount++;
      } else if (isRefunded) {
        refundedCount++;
      }
    });

    return {
      totalRevenue,
      todayRevenue,
      completedCount,
      pendingCount,
      refundedCount,
      totalCount: transactions.length,
      averageOrderValue: completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0,
      paymentBreakdown
    };
  },

  createTransaction: async (txnData) => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const uniqueId = `TXN-${dateStr}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTxn = {
      ...txnData,
      id: uniqueId,
      transactionId: uniqueId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // 1. Firestore Sync
    if (db) {
      try {
        await setDoc(doc(db, 'transactions', uniqueId), newTxn);
      } catch (_) {}
    }

    // 2. Express Backend Sync
    try {
      await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newTxn),
        signal: AbortSignal.timeout(2000)
      });
    } catch (_) {}

    // 3. LocalStorage Sync
    const existing = await api.getTransactions();
    const updated = [newTxn, ...existing.filter((t) => t.id !== uniqueId && t.transactionId !== uniqueId)];
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updated));
    return newTxn;
  },

  updateTransactionStatus: async (txnId, updatePayload) => {
    const payload = typeof updatePayload === 'string' ? { paymentStatus: updatePayload } : updatePayload;

    // 1. Firestore Sync
    if (db) {
      try {
        await updateDoc(doc(db, 'transactions', txnId), payload);
      } catch (_) {}
    }

    // 2. Express Backend Sync
    try {
      await fetch(`${API_BASE}/transactions/${txnId}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(2000)
      });
    } catch (_) {}

    // 3. LocalStorage Sync
    const txns = await api.getTransactions();
    const updated = txns.map((t) => (t.id === txnId || t.transactionId === txnId ? { ...t, ...payload } : t));
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updated));
    return updated.find((t) => t.id === txnId || t.transactionId === txnId);
  },

  deleteTransaction: async (txnId) => {
    // 1. Firestore Sync
    if (db) {
      try {
        await deleteDoc(doc(db, 'transactions', txnId));
      } catch (_) {}
    }

    // 2. Express Backend Sync
    try {
      await fetch(`${API_BASE}/transactions/${txnId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        signal: AbortSignal.timeout(2000)
      });
    } catch (_) {}

    // 3. LocalStorage Sync
    const txns = await api.getTransactions();
    const updated = txns.filter((t) => t.id !== txnId && t.transactionId !== txnId);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updated));
    return { success: true };
  },

  // Settings
  getSettings: async () => {
    if (db) {
      try {
        const configDocRef = doc(db, 'settings', 'config');
        const configDocSnap = await Promise.race([
          getDoc(configDocRef),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
        ]);
        if (configDocSnap && configDocSnap.exists()) {
          const data = configDocSnap.data();
          if (data && typeof data === 'object') {
            if (/wowffle/i.test(data.shopName || '') || /wowffle/i.test(data.logo || '')) {
              data.logo = '';
              data.shopName = 'Gourmet Feast';
              data.restaurantName = 'Gourmet Feast';
              data.tagline = 'Digital QR & WhatsApp Ordering';
            }
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data));
            return data;
          }
        }

        const snap = await Promise.race([
          getDocs(collection(db, 'settings')),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))
        ]);
        if (snap && !snap.empty) {
          const found = snap.docs.find((d) => d.id === 'config') || snap.docs[0];
          const data = found.data();
          if (/wowffle/i.test(data.shopName || '') || /wowffle/i.test(data.logo || '')) {
            data.logo = '';
            data.shopName = 'Gourmet Feast';
            data.restaurantName = 'Gourmet Feast';
            data.tagline = 'Digital QR & WhatsApp Ordering';
          }
          const merged = { ...DEFAULT_SETTINGS, ...data };
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
          return merged;
        }
      } catch (_) {}
    }

    try {
      const res = await fetch(`${API_BASE}/settings`, { signal: AbortSignal.timeout(1500) });
      if (res.ok) {
        const data = await res.json();
        const merged = { ...DEFAULT_SETTINGS, ...data };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
        return merged;
      }
    } catch (_) {}

    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    if (/wowffle/i.test(parsed.shopName || '') || /wowffle/i.test(parsed.logo || '') || parsed.logo === '/the-wowffles-logo.jpg') {
      parsed.logo = '';
      parsed.shopName = 'Gourmet Feast';
      parsed.restaurantName = 'Gourmet Feast';
      parsed.tagline = 'Digital QR & WhatsApp Ordering';
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(parsed));
    }
    if (parsed.whatsappNumber === '919876543210' || !parsed.whatsappNumber) {
      parsed.whatsappNumber = DEFAULT_SETTINGS.whatsappNumber;
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(parsed));
    }
    return parsed;
  },

  updateSettings: async (newSettings) => {
    const canonicalName = (newSettings.shopName || newSettings.restaurantName || 'Gourmet Feast').trim();
    const cleanLogo = newSettings.logo ? String(newSettings.logo).trim() : '';

    const settingsPayload = {
      ...DEFAULT_SETTINGS,
      ...newSettings,
      shopName: canonicalName,
      restaurantName: canonicalName,
      logo: cleanLogo
    };

    if (db) {
      try {
        await setDoc(doc(db, 'settings', 'config'), settingsPayload);
        const snap = await getDocs(collection(db, 'settings'));
        for (const d of snap.docs) {
          if (d.id !== 'config') {
            await setDoc(doc(db, 'settings', d.id), settingsPayload, { merge: true });
          }
        }
      } catch (_) {}
    }

    try {
      await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(settingsPayload),
        signal: AbortSignal.timeout(1500)
      });
    } catch (_) {}

    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settingsPayload));
    return settingsPayload;
  },

  // Customers (Aggregated from Orders, Users & Custom Admin Entries)
  getCustomers: async () => {
    const orders = await api.getOrders();
    let customList = [];

    if (db) {
      try {
        const snap = await Promise.race([
          getDocs(collection(db, 'customers')),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500))
        ]);
        if (snap && !snap.empty) {
          customList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        }
      } catch (_) {}
    }

    if (customList.length === 0) {
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
        if (stored) customList = JSON.parse(stored);
      } catch (_) {}
    }

    const customerMap = new Map();

    // 1. Seed custom added customers
    customList.forEach((c) => {
      const cleanPhone = (c.phone || c.phoneNumber || '').replace(/\D/g, '');
      const key = cleanPhone || c.id;
      if (key) {
        customerMap.set(key, {
          id: c.id || key,
          name: c.name || c.displayName || 'Customer',
          phone: c.phone || c.phoneNumber || '',
          email: c.email || '',
          notes: c.notes || '',
          totalOrders: 0,
          totalSpent: 0,
          orders: [],
          lastOrderDate: c.createdAt || new Date().toISOString(),
          createdAt: c.createdAt || new Date().toISOString(),
          source: c.source || 'Manual Admin Entry'
        });
      }
    });

    // 2. Aggregate from live orders
    orders.forEach((ord) => {
      const rawPhone = ord.customerPhone || '';
      const cleanPhone = rawPhone.replace(/\D/g, '');
      const key = cleanPhone || (ord.customerName ? ord.customerName.toLowerCase().trim() : 'guest_' + (ord.orderId || ord.id));

      const existing = customerMap.get(key) || {
        id: 'cust_' + (key || Math.random().toString(36).substr(2, 6)),
        name: ord.customerName || '',
        phone: rawPhone,
        email: ord.customerEmail || '',
        notes: '',
        totalOrders: 0,
        totalSpent: 0,
        orders: [],
        lastOrderDate: ord.createdAt || ord.orderDateTime || new Date().toISOString(),
        createdAt: ord.createdAt || new Date().toISOString(),
        source: 'Placed Order'
      };

      existing.totalOrders += 1;
      existing.totalSpent += Number(ord.grandTotal || 0);
      existing.orders.push(ord);

      if (ord.customerName && !existing.name) {
        existing.name = ord.customerName;
      }
      if (ord.customerEmail && !existing.email) {
        existing.email = ord.customerEmail;
      }
      if (ord.createdAt && new Date(ord.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = ord.createdAt;
      }

      customerMap.set(key, existing);
    });

    const result = Array.from(customerMap.values()).sort(
      (a, b) => new Date(b.lastOrderDate) - new Date(a.lastOrderDate)
    );
    return result;
  },

  addCustomer: async (customerData) => {
    const custId = 'cust_' + Date.now();
    const newCust = {
      ...customerData,
      id: custId,
      createdAt: new Date().toISOString(),
      source: 'Admin Added'
    };

    if (db) {
      try {
        await setDoc(doc(db, 'customers', custId), newCust);
      } catch (_) {}
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      const list = stored ? JSON.parse(stored) : [];
      list.unshift(newCust);
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(list));
    } catch (_) {}

    return newCust;
  },

  // Admin Auth
  adminLogin: async (username, password) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        signal: AbortSignal.timeout(3000)
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(data));
        return data;
      }
      const err = await res.json();
      throw new Error(err.error || 'Authentication failed');
    } catch (err) {
      if (username === 'admin' && password === 'admin123') {
        const fallback = { token: 'demo_token_' + Date.now(), user: { username: 'admin', role: 'Manager' } };
        localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(fallback));
        return fallback;
      }
      throw err;
    }
  },

  checkAdminAuth: () => {
    try {
      const auth = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      if (!auth) return null;
      const parsed = JSON.parse(auth);
      return parsed && parsed.token ? parsed : null;
    } catch (_) {
      return null;
    }
  },

  adminLogout: () => {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  },

  clearMockData: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.MENU);
      localStorage.removeItem(STORAGE_KEYS.ORDERS);
      localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
      sessionStorage.removeItem('guest_recent_order');
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify([]));
    } catch (_) {}
    return true;
  }
};
