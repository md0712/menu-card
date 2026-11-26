# 🍽️ Gourmet Feast - Smart Digital Menu & QR Ordering System

A full-stack, contactless digital restaurant menu and ordering system featuring QR code scanning at tables, real-time cart and order placement, direct kitchen KOT, WhatsApp captain alerts, and a comprehensive Admin CMS dashboard.

---

## 🚀 Key Features

### 👤 Customer Experience
- **Interactive Visual Menu:** High-resolution dish photos, veg / non-veg tags, spice indicators, chef's choice badges, ratings, and instant search.
- **Table QR Scanning:** Tables have unique QR codes (`/?table=X`) automatically pre-filling the customer's table number upon scanning.
- **Wishlist & Favorites:** Customers can bookmark favorite dishes and transfer them straight to the cart with one click.
- **Dynamic Cart & Bill Summary:** Live subtotal calculation, tax breakdown (GST), takeaway vs. dine-in packaging charges, and custom chef instructions.
- **WhatsApp Direct Ordering:** Formats orders with items, pricing, table number, and instructions into a clean WhatsApp message sent directly to the restaurant captain/manager.

### 🛡️ Admin & Kitchen CMS
- **Live Kitchen Order Tickets (KOT):** Real-time order status tracking (`Pending` ➔ `Preparing` ➔ `Ready` ➔ `Served`) with printable thermal KOT tickets.
- **Menu Management:** Add, edit, delete dishes, update prices, and toggle out-of-stock items in real-time.
- **Category Management:** Create, customize, and reorder categories with custom emoji icons.
- **QR Standee Generator:** Generate and download table standee QR codes for each dining table with one click.
- **Sales Analytics:** Track total daily revenue, active orders, and top-selling dishes.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, React Router DOM, Canvas Confetti.
- **State Management:** React Context API with LocalStorage caching and Firebase synchronization readiness.
- **Backend:** Node.js, Express, Firebase Firestore / Firebase Admin SDK.

---

## 🏁 Quick Start Guide

### 1. Run the Frontend (Customer App & Admin Panel)
```bash
cd digital-menu/frontend
npm install
npm run dev
```
Open your browser at `http://localhost:3000`

### 2. Admin Credentials (Demo)
- **Portal URL:** `http://localhost:3000/admin/login`
- **Username:** `admin`
- **Password:** `admin123`

### 3. Run the Backend API
```bash
cd digital-menu/backend
npm install
npm run dev
```
Backend server will run on `http://localhost:5000`
