import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';

// Customer Pages
import Home from './pages/Home';
import Menu from './pages/Menu';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';

// Admin Pages
import AdminLogin from './admin/AdminLogin';
import AdminProtectedRoute from './admin/AdminProtectedRoute';
import Dashboard from './admin/Dashboard';
import ManageMenu from './admin/ManageMenu';
import ManageCategories from './admin/ManageCategories';
import ManageOrders from './admin/ManageOrders';
import ManageTransactions from './admin/ManageTransactions';
import ManageCustomers from './admin/ManageCustomers';
import Settings from './admin/Settings';

// Context Providers
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import AuthModal from './components/AuthModal';
import CustomerProtectedRoute from './components/CustomerProtectedRoute';
function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const { currentUser, loading: authLoading, setAuthModalOpen } = useAuth();
  const { settings } = useSettings();

  // First-time customer prompt: ask for mobile number on initial visit when enabled
  useEffect(() => {
    if (!isAdminRoute && !authLoading && !currentUser && settings?.requireLoginOnStart !== false) {
      const prompted = sessionStorage.getItem('first_time_mobile_prompted');
      if (!prompted) {
        sessionStorage.setItem('first_time_mobile_prompted', '1');
        setAuthModalOpen(true);
      }
    }
  }, [isAdminRoute, authLoading, currentUser, settings?.requireLoginOnStart, setAuthModalOpen]);

  return (
    <div className="flex flex-col min-h-screen overflow-x-clip">
      {!isAdminRoute && <Navbar />}
      {!isAdminRoute && <AuthModal />}
      <main className="flex-1">
        <Routes>
          {/* Customer Facing Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/track-order" element={<OrderHistory />} />
          <Route
            path="/checkout"
            element={
              <CustomerProtectedRoute>
                <Checkout />
              </CustomerProtectedRoute>
            }
          />

          {/* Admin Routes - Protected with Authentication Control */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <Dashboard />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/menu"
            element={
              <AdminProtectedRoute>
                <ManageMenu />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <AdminProtectedRoute>
                <ManageCategories />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <AdminProtectedRoute>
                <ManageOrders />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <AdminProtectedRoute>
                <ManageTransactions />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <AdminProtectedRoute>
                <ManageCustomers />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AdminProtectedRoute>
                <Settings />
              </AdminProtectedRoute>
            }
          />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Router
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true
              }}
            >
              <AppContent />
            </Router>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
