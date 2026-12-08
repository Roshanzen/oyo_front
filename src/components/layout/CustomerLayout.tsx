import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import CategoryBar from '../common/CategoryBar';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';
import { ChatConcierge } from './ChatConcierge';
import { ErrorBoundary } from '../common/ErrorBoundary';

interface CustomerLayoutProps {
  children?: React.ReactNode;
  showCategoryBar?: boolean;
}

/**
 * Shared customer-side layout for OyoPasal.
 * Houses the top navigation Header, dynamic CategoryBar, flexible full-width content container,
 * sticky bottom customer Footer, mobile navigation pill, and customer ChatConcierge.
 * Ensures the footer sits cleanly at the bottom on short pages and follows content on longer pages.
 */
export default function CustomerLayout({ children, showCategoryBar = true }: CustomerLayoutProps) {
  return (
    <div className="customer-shell w-full min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased transition-colors duration-200">
      {/* Unified Sticky Header: Main Navigation + Attached Category Strip */}
      <div className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors duration-200">
        <Header />
        {showCategoryBar && (
          <ErrorBoundary fallbackTitle="Category navigation unavailable">
            <CategoryBar />
          </ErrorBoundary>
        )}
      </div>

      <main className="flex-1 w-full pt-4">
        {children || <Outlet />}
      </main>

      <ErrorBoundary fallbackTitle="Footer unavailable">
        <Footer />
      </ErrorBoundary>
      <MobileBottomNav />
      <ChatConcierge />
    </div>
  );
}
