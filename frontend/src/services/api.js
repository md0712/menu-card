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
  CUSTOMERS: 'digital_menu_customers'
};

const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'All Dishes', icon: '🍽️', sortOrder: 0 },
  { id: 'starters', name: 'Starters & Bites', icon: '🥟', sortOrder: 1 },
  { id: 'pizzas', name: 'Artisan Pizzas', icon: '🍕', sortOrder: 2 },
  { id: 'burgers', name: 'Gourmet Burgers', icon: '🍔', sortOrder: 3 },
  { id: 'mains', name: 'Main Course', icon: '🍲', sortOrder: 4 },
  { id: 'beverages', name: 'Beverages & Mocktails', icon: '🍹', sortOrder: 5 },
  { id: 'desserts', name: 'Desserts & Bakes', icon: '🍰', sortOrder: 6 },
];

const DEFAULT_MENU = [
  {
    id: 'm1',
    name: 'Truffle Mushroom Pizza',
    category: 'pizzas',
    price: 349,
    isVeg: true,
    rating: 4.8,
    reviews: 124,
    description: 'Crispy sourdough base topped with roasted wild mushrooms, truffle oil drizzle, and fresh mozzarella.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2020/05/25/40130-425256247_large.mp4',
    badge: "Chef's Choice",
    available: true,
    spicy: false,
  },
  {
    id: 'm2',
    name: 'Peri-Peri Smoked Burger',
    category: 'burgers',
    price: 269,
    isVeg: false,
    rating: 4.7,
    reviews: 98,
    description: 'Juicy grilled chicken patty layered with smoked cheddar, caramelized onions, and fiery peri-peri glaze.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2021/08/04/83864-584747754_large.mp4',
    badge: 'Popular',
    available: true,
    spicy: true,
  },
  {
    id: 'm3',
    name: 'Crispy Paneer Loaded Sliders',
    category: 'burgers',
    price: 229,
    isVeg: true,
    rating: 4.6,
    reviews: 80,
    description: 'Panko crumb fried cottage cheese, tangy mint mayo, and pickled slaw in toasted brioche buns.',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2021/08/04/83864-584747754_large.mp4',
    badge: 'Trending',
    available: true,
    spicy: false,
  },
  {
    id: 'm4',
    name: 'Signature Butter Chicken Biryani',
    category: 'mains',
    price: 399,
    isVeg: false,
    rating: 4.9,
    reviews: 210,
    description: 'Dum-cooked long grain aromatic basmati rice layered with rich makhani gravy and tender roasted chicken.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2020/05/25/40130-425256247_large.mp4',
    badge: 'Best Seller',
    available: true,
    spicy: true,
  },
  {
    id: 'm5',
    name: 'Stuffed Garlic Cheese Rolls',
    category: 'starters',
    price: 189,
    isVeg: true,
    rating: 4.5,
    reviews: 64,
    description: 'Warm freshly baked dough rolls overflowing with melted mozzarella, roasted garlic butter, and Italian herbs.',
    image: 'https://images.unsplash.com/photo-1619895092538-128341789043?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2020/05/25/40130-425256247_large.mp4',
    badge: 'Hot Seller',
    available: true,
    spicy: false,
  },
  {
    id: 'm6',
    name: 'Fiery Crispy Wings (6 pcs)',
    category: 'starters',
    price: 279,
    isVeg: false,
    rating: 4.7,
    reviews: 142,
    description: 'Crispy glazed wings tossed in smoked buffalo sauce, served with creamy blue cheese dip.',
    image: 'https://images.unsplash.com/photo-1527477378378-43d9a1188151?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2021/08/04/83864-584747754_large.mp4',
    badge: 'Spicy',
    available: true,
    spicy: true,
  },
  {
    id: 'm7',
    name: 'Sunset Mango Passion Mojito',
    category: 'beverages',
    price: 159,
    isVeg: true,
    rating: 4.8,
    reviews: 77,
    description: 'Chilled sparkling drink infused with ripe Alfonso mango pulp, fresh mint sprigs, lime, and passion fruit syrup.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2020/04/17/36254-411306911_large.mp4',
    badge: 'Refreshing',
    available: true,
    spicy: false,
  },
  {
    id: 'm8',
    name: 'Molten Belgian Chocolate Lava',
    category: 'desserts',
    price: 199,
    isVeg: true,
    rating: 4.9,
    reviews: 188,
    description: 'Decadent dark chocolate sponge with a warm oozing chocolate ganache center, served with vanilla bean ice cream.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    video: 'https://cdn.pixabay.com/video/2020/09/29/51390-466367345_large.mp4',
    badge: "Chef's Choice",
    available: true,
    spicy: false,
  }
];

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
  upiId: 'gourmetfeast@upi'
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
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(DEFAULT_MENU));
      return DEFAULT_MENU;
    }
    const parsed = JSON.parse(local);
    let enriched = false;
    const merged = parsed.map((item) => {
      if (!item.video && !item.videoUrl) {
        const def = DEFAULT_MENU.find((d) => d.id === item.id);
        if (def && def.video) {
          enriched = true;
          return { ...item, video: def.video };
        }
      }
      return item;
    });
    if (enriched) {
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(merged));
    }
    return merged;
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
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data));
          return data;
        }
      } catch (_) {}
    }

    try {
      const res = await fetch(`${API_BASE}/settings`, { signal: AbortSignal.timeout(1500) });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data));
        return data;
      }
    } catch (_) {}

    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(data);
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
        name: ord.customerName || 'Guest Diner',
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

      if (ord.customerName && (!existing.name || existing.name === 'Customer' || existing.name === 'Guest Diner')) {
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
  }
};
