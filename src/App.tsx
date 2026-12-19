import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { BackButton } from './components/common/BackButton';
import { CustomerRoute, AdminRoute } from './components/auth/ProtectedRoutes';

import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { AppointmentPage } from './pages/Appointment';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Profile } from './pages/Profile';
import { Orders } from './pages/Orders';
import { Wishlist } from './pages/Wishlist';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminProductForm } from './pages/admin/AdminProductForm';
import { AdminProductImport } from './pages/admin/AdminProductImport';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminBrands } from './pages/admin/AdminBrands';
import { AdminBanners } from './pages/admin/AdminBanners';
import { AdminAppointments } from './pages/admin/AdminAppointments';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminOffers } from './pages/admin/AdminOffers';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminLayout } from './components/admin/AdminLayout';
import { useMagneticHover, useScrollReveal } from './hooks/useSiteMotion';

const AppLayout: React.FC = () => {
  useMagneticHover();
  useScrollReveal();
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const isAdminRoute = location.pathname.startsWith('/admin');
  
  // Auth routes where Header and Footer are completely removed as requested
  const isAuthRoute = [
    '/login',
    '/signup',
    '/register',
    '/forgot-password',
    '/reset-password'
  ].includes(location.pathname);

  const showHeader = !isHomePage && !isAdminRoute && !isAuthRoute;
  const showFooter = !isHomePage && !isAdminRoute && !isAuthRoute;

  return (
    <div className="app-viewport min-h-screen flex flex-col">
      {/* Header displayed only on standard boutique pages */}
      {showHeader && <Header />}

      {/* Global Back Navigation Bar across all inner boutique pages */}
      {!isHomePage && !isAdminRoute && !isAuthRoute && (
        <div className="bg-[#FAF7F2] border-b border-ivory-border py-2.5 px-4 sm:px-6 lg:px-8 shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <BackButton label="Back" fallbackPath="/" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-champagne-dark font-bold hidden sm:inline-block">
              Rangparia Vision Atelier â€¢ Bilimora
            </span>
          </div>
        </div>
      )}

      <main id="mainContent" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/appointment" element={<AppointmentPage />} />
          
          {/* Customer Authentication (Standalone screens without Header/Footer) */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Customer Protected Pages */}
          <Route path="/profile" element={
            <CustomerRoute>
              <Profile />
            </CustomerRoute>
          } />
          <Route path="/orders" element={
            <CustomerRoute>
              <Orders />
            </CustomerRoute>
          } />
          
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Admin Terminal & Operations */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/add" element={<AdminProductForm />} />
            <Route path="products/edit/:id" element={<AdminProductForm />} />
            <Route path="product-import" element={<AdminProductImport />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="brands" element={<AdminBrands />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="offers" element={<AdminOffers />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={
            <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '3rem', color: 'var(--color-burgundy)' }}>404</h1>
              <p>Page Not Found</p>
              <Link to="/" className="btn btn-primary-luxe" style={{ marginTop: '1rem', display: 'inline-block' }}>
                Return to Home
              </Link>
            </div>
          } />
        </Routes>
      </main>

      {/* Footer displayed only on standard boutique pages */}
      {showFooter && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <AppLayout />
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
