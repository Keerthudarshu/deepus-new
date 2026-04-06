import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';

// Import your page components
import Homepage from './pages/homepage';
import ProductCollectionGrid from './pages/product-collection-grid';
import ProductDetailPage from './pages/product-detail-page';
import ShoppingCart from './pages/shopping-cart';
import CheckoutProcess from './pages/checkout-process';
import UserAuth from './pages/user-auth';
import ResetPassword from './pages/reset-password';
import UserAccountDashboard from './pages/user-account-dashboard';
import AdminLogin from './pages/admin-login';
import AdminPanel from './pages/admin-panel';
import AdminDashboard from './pages/admin-dashboard';
import NotFound from './pages/NotFound';
import AboutUs from './pages/about-us';
import OrderTracking from './pages/order-tracking';
import ReturnRequest from './pages/return-request';

// Policy and Information Pages
import FAQ from './pages/faq';
import Shipping from './pages/shipping';
import ReturnPolicy from './pages/return-policy';
import PaymentPolicy from './pages/payment-policy';
import Terms from './pages/terms';
import Privacy from './pages/privacy';
import CookiePolicy from './pages/cookie-policy';
import Contact from './pages/contact';
import Blogs from './pages/blogs';
import Careers from './pages/careers';
import VideoCall from './pages/video-call';
import StoreVisit from './pages/store-visit';
import StoreLocator from './pages/store-locator';

// Protected Route Component
const ProtectedAdminRoute = ({ children }) => {
  const adminUser = JSON.parse(localStorage.getItem('adminUser') || 'null');
  const sessionData = localStorage.getItem('neenu_auth_session');
  
  let isValidAdmin = false;
  
  // Trust backend-issued admin role persisted at login
  if (adminUser && (adminUser.role || '').toLowerCase() === 'admin') {
    isValidAdmin = true;
  } else if (sessionData) {
    try {
      const session = JSON.parse(sessionData);
      // Minimal fallback; main trust is adminUser role
      isValidAdmin = !!session?.userId;
    } catch (error) {
      console.error('Invalid session data:', error);
    }
  }
  
  if (!isValidAdmin) {
    localStorage.removeItem('adminUser');
    localStorage.removeItem('neenu_auth_session');
    return <Navigate to="/admin-login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="App">
            <ErrorBoundary>
              <ScrollToTop />
              <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/homepage" element={<Homepage />} />
                <Route path="/product-collection-grid" element={<ProductCollectionGrid />} />
                <Route path="/product-detail-page/:id" element={<ProductDetailPage />} />
                <Route path="/product-detail-page" element={<ProductDetailPage />} />
                <Route path="/shopping-cart" element={<ShoppingCart />} />
                <Route 
                  path="/checkout-process" 
                  element={
                    <ProtectedRoute message="Please sign in to continue with checkout">
                      <CheckoutProcess />
                    </ProtectedRoute>
                  } 
                />
                <Route path="/user-login" element={<UserAuth />} />
                <Route path="/user-register" element={<UserAuth />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route 
                  path="/user-account-dashboard" 
                  element={
                    <ProtectedRoute message="Please sign in to access your account dashboard">
                      <UserAccountDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route path="/admin-login" element={<AdminLogin />} />
                <Route 
                  path="/admin-dashboard" 
                  element={
                    <ProtectedAdminRoute>
                      <AdminDashboard />
                    </ProtectedAdminRoute>
                  } 
                />
                <Route 
                  path="/admin-panel" 
                  element={
                    <ProtectedAdminRoute>
                      <AdminPanel />
                    </ProtectedAdminRoute>
                  } 
                />
                                {/* Order Tracking */}
                <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
                {/* Return Request */}
                <Route path="/order-return/:orderId" element={<ReturnRequest />} />
                                {/* Policy and Information Pages */}
                <Route path="/faq" element={<FAQ />} />
                <Route path="/shipping" element={<Shipping />} />
                <Route path="/return-policy" element={<ReturnPolicy />} />
                <Route path="/payment-policy" element={<PaymentPolicy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/cookie-policy" element={<CookiePolicy />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/blogs" element={<Blogs />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/video-call" element={<VideoCall />} />
                <Route path="/store-visit" element={<StoreVisit />} />
                <Route path="/store-locator" element={<StoreLocator />} />
                                <Route path="/about-us" element={<AboutUs />} />
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
