import React, { Suspense, lazy } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import HomePage from '../pages/home/HomePage';
import { SellerRoute } from './SellerRoute';
import { ProtectedRoute } from './ProtectedRoute';

// Route-based code splitting for production bundle optimization
const ProductDetailPage = lazy(() => import('../pages/products/ProductDetailPage'));
const SearchPage = lazy(() => import('../pages/products/SearchPage'));
const CategoryPage = lazy(() => import('../pages/categories/CategoryPage'));
const CheckoutPage = lazy(() => import('../pages/checkout/CheckoutPage'));
const PaymentCallbackPage = lazy(() => import('../pages/payments/PaymentCallbackPage'));
const OrderTrackingPage = lazy(() => import('../pages/orders/OrderTrackingPage'));
const AccountPage = lazy(() => import('../pages/profile/AccountPage'));
const SellerPortalPage = lazy(() => import('../pages/seller/SellerPortalPage'));
const StoresListPage = lazy(() => import('../pages/stores/StoresListPage'));
const StoreDetailPage = lazy(() => import('../pages/stores/StoreDetailPage'));
const AdminPortalPage = lazy(() => import('../pages/admin/AdminPortalPage'));
const AdminFleetConsolePage = lazy(() => import('../pages/admin/AdminFleetConsolePage'));
const RiderPortalPage = lazy(() => import('../pages/admin/RiderPortalPage'));
const RiderApplyPage = lazy(() => import('../pages/rider/RiderOnboardingPages').then((m) => ({ default: m.RiderApplyPage })));
const RiderTrackApplicationPage = lazy(() => import('../pages/rider/RiderOnboardingPages').then((m) => ({ default: m.RiderTrackApplicationPage })));
const RiderActivationPage = lazy(() => import('../pages/rider/RiderOnboardingPages').then((m) => ({ default: m.RiderActivationPage })));
const BecomeSellerPage = lazy(() => import('../pages/seller/BecomeSellerPage'));
const BecomeSellerLoginPage = lazy(() => import('../pages/seller/BecomeSellerLoginPage'));
const TrackApplicationPage = lazy(() => import('../pages/seller/TrackApplicationPage'));
const VendorActivationPage = lazy(() => import('../pages/seller/VendorActivationPage'));
const CustomerPrivacyPolicyPage = lazy(() => import('../pages/legal/CustomerPrivacyPolicyPage'));
const VendorPrivacyPolicyPage = lazy(() => import('../pages/legal/VendorPrivacyPolicyPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));

const STOREFRONT_ALLOWED_ROLES = [
  'CUSTOMER',
  'SUPER_ADMIN',
  'ADMIN',
  'OPERATIONS_ADMIN',
  'FINANCE_ADMIN',
  'SUPPORT_ADMIN',
];

function PageFallback() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <div className="w-8 h-8 border-3 border-[#009640] border-t-[#EA2825] rounded-full animate-spin" />
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Loading <span className="text-[#EA2825] font-extrabold">Oyo</span><span className="text-[#009640] font-extrabold">Pasal</span>...
      </span>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/stores" element={<StoresListPage />} />
        <Route path="/outlets" element={<StoresListPage />} />
        <Route path="/stores/:slug" element={<StoreDetailPage />} />
        <Route path="/outlets/:slug" element={<StoreDetailPage />} />
        <Route path="/categories" element={<CategoryPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/categories/:slug" element={<CategoryPage />} />
        <Route path="/departments/:slug" element={<CategoryPage />} />
        <Route path="/department/:slug" element={<CategoryPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/checkout" element={<ProtectedRoute allowedRoles={STOREFRONT_ALLOWED_ROLES}><CheckoutPage /></ProtectedRoute>} />
        <Route path="/payment/callback" element={<ProtectedRoute allowedRoles={STOREFRONT_ALLOWED_ROLES}><PaymentCallbackPage /></ProtectedRoute>} />
        <Route path="/checkout/success" element={<ProtectedRoute allowedRoles={STOREFRONT_ALLOWED_ROLES}><PaymentCallbackPage /></ProtectedRoute>} />
        <Route path="/checkout/failure" element={<ProtectedRoute allowedRoles={STOREFRONT_ALLOWED_ROLES}><PaymentCallbackPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<OrderTrackingPage />} />
        <Route path="/account" element={<ProtectedRoute allowedRoles={STOREFRONT_ALLOWED_ROLES}><AccountPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<Navigate to="/account?tab=wishlist" replace />} />
        <Route path="/become-seller" element={<BecomeSellerLoginPage />} />
        <Route path="/seller/apply" element={<BecomeSellerPage />} />
        <Route path="/seller/track" element={<TrackApplicationPage />} />
        <Route path="/track-application" element={<TrackApplicationPage />} />
        <Route path="/vendor/activate" element={<VendorActivationPage />} />
        <Route path="/seller/activate" element={<VendorActivationPage />} />
        <Route path="/privacy-policy" element={<CustomerPrivacyPolicyPage />} />
        <Route path="/vendor/privacy-policy" element={<VendorPrivacyPolicyPage />} />
        <Route path="/seller/privacy-policy" element={<VendorPrivacyPolicyPage />} />
        <Route
          path="/seller"
          element={
            <SellerRoute strict>
              <SellerPortalPage />
            </SellerRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signin" element={<LoginPage />} />
        <Route path="/register" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:uidb64/:token" element={<ResetPasswordPage />} />
        <Route path="/admin" element={<AdminPortalPage />} />
        <Route path="/admin/fleet" element={<AdminFleetConsolePage />} />
        <Route path="/admin/delivery" element={<AdminFleetConsolePage />} />
        <Route path="/rider" element={<RiderPortalPage />} />
        <Route path="/rider/apply" element={<RiderApplyPage />} />
        <Route path="/rider/track" element={<RiderTrackApplicationPage />} />
        <Route path="/rider/activate" element={<RiderActivationPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Suspense>
  );
}
