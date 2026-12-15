/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppProvider } from './context';
import { AppRoutes } from './routes';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import Header from './components/layout/Header';
import CategoryBar from './components/common/CategoryBar';
import Footer from './components/layout/Footer';
import MobileBottomNav from './components/layout/MobileBottomNav';
import { ChatConcierge } from './components/layout/ChatConcierge';
import CartDrawer from './components/modals/CartDrawer';
import LocationModal from './components/modals/LocationModal';
import BecomeSellerModal from './components/modals/BecomeSellerModal';
import SellerLoginModal from './components/modals/SellerLoginModal';
import SellerDashboardModal from './components/modals/SellerDashboardModal';
import LoginModal from './components/modals/LoginModal';
import ToastContainer from './components/feedback/ToastContainer';

function AppShell() {
  const location = useLocation();

  // Informational legal policy routes should show the footer even if starting with /vendor or /seller
  const isPolicyRoute =
    location.pathname === '/privacy-policy' ||
    location.pathname === '/vendor/privacy-policy' ||
    location.pathname === '/seller/privacy-policy';

  const hideStorefrontHeader =
    !isPolicyRoute && (
      location.pathname.startsWith('/admin') ||
      location.pathname.startsWith('/seller')
    );

  const isPortalRoute =
    !isPolicyRoute && (
      location.pathname.startsWith('/admin') ||
      location.pathname.startsWith('/rider') ||
      location.pathname.startsWith('/seller') ||
      location.pathname.startsWith('/vendor') ||
      location.pathname.startsWith('/supplier') ||
      location.pathname === '/become-seller' ||
      location.pathname === '/track-application'
    );

  return (
    <div
      className={`${
        !isPortalRoute
          ? 'customer-shell bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100'
          : 'bg-[#F8FAFC] text-slate-900 dark:bg-slate-800/70 dark:text-slate-100'
      } w-full min-h-screen flex flex-col font-sans antialiased transition-colors duration-200`}
    >
      {/* Sticky Upper Header + Non-Sticky Lower Category Strip (hidden on /admin and /seller) */}
      {!hideStorefrontHeader && (
        <>
          <div
            className={`sticky top-0 z-50 w-full backdrop-blur-md border-b shadow-xs transition-colors duration-200 ${
              !isPortalRoute
                ? 'bg-white/95 dark:bg-[#0F172A]/95 border-slate-200/80 dark:border-slate-800'
                : 'bg-white/95 border-slate-200/80 dark:bg-[#0F172A]/95 dark:border-slate-800'
            }`}
          >
            <Header />
          </div>
          {!isPortalRoute && (
            <ErrorBoundary fallbackTitle="Category navigation unavailable">
              <CategoryBar />
            </ErrorBoundary>
          )}
        </>
      )}

      <main className={hideStorefrontHeader ? 'flex-1 w-full' : 'flex-1 w-full pt-2'}>
        <ErrorBoundary fallbackTitle="Page failed to render">
          <AppRoutes />
        </ErrorBoundary>
      </main>

      {!isPortalRoute && (
        <ErrorBoundary fallbackTitle="Footer unavailable">
          <Footer />
        </ErrorBoundary>
      )}

      <CartDrawer />
      <LocationModal />
      <BecomeSellerModal />
      <SellerLoginModal />
      <SellerDashboardModal />
      <LoginModal />
      {!isPortalRoute && <MobileBottomNav />}
      {!isPortalRoute && <ChatConcierge />}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary fallbackTitle="OyoPasal encountered a rendering issue">
      <AppProvider>
        <BrowserRouter>
          <ErrorBoundary fallbackTitle="OyoPasal view failed to render">
            <AppShell />
          </ErrorBoundary>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
