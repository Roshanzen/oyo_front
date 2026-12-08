import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Moon,
  ShoppingBag,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context';
import { notificationService } from '../../services';
import { messagingService } from '../../services/messagingService';
import { NotificationItem } from '../../types';
import HeaderSearchBar from './header/HeaderSearchBar';
import UserMenuDropdown from './header/UserMenuDropdown';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const {
    cart,
    cartLoading,
    setCartDrawerOpen,
    currentAddress,
    setLocationModalOpen,
    setBecomeSellerModalOpen,
    currentSeller,
    user,
    setLoginModalOpen,
    logoutCustomer,
    wishlistIds,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    t,
    formatPrice,
  } = useApp();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifError, setNotifError] = useState('');

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    setNotifLoading(true);
    setNotifError('');
    try {
      const res = await notificationService.getNotifications();
      const list = Array.isArray(res?.results) ? res.results : (Array.isArray(res) ? (res as any) : []);
      setNotifications(list);
    } catch (err) {
      setNotifError(err instanceof Error ? err.message : 'Unable to load notifications');
    } finally {
      setNotifLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [user?.id, loadNotifications]);

  const markNotificationRead = async (id: string) => {
    if (!user) return;
    try {
      await notificationService.markNotificationRead(id);
      setNotifications((prev) => (Array.isArray(prev) ? prev : []).map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      setNotifError(err instanceof Error ? err.message : 'Could not update notification');
    }
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    try {
      await notificationService.markAllNotificationsRead();
      setNotifications((prev) => (Array.isArray(prev) ? prev : []).map((n) => ({ ...n, read: true })));
    } catch (err) {
      setNotifError(err instanceof Error ? err.message : 'Could not mark notifications as read');
    }
  };

  const [unreadMsgCount, setUnreadMsgCount] = useState<number>(0);

  useEffect(() => {
    if (!user) {
      setUnreadMsgCount(0);
      return;
    }
    const loadUnreadMsg = () => {
      if (!user || document.hidden) return;
      messagingService
        .getUnreadCount()
        .then((res) => {
          setUnreadMsgCount(res?.total ?? res?.customer_unread ?? 0);
        })
        .catch(() => { });
    };
    loadUnreadMsg();
    const interval = setInterval(loadUnreadMsg, 12000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const unreadCount = (Array.isArray(notifications) ? notifications : []).filter((n) => Boolean(n && !n.read)).length;
  const totalItems = cart ? cart.item_count : 0;
  const cartTotal = cart ? cart.total : 0;

  return (
    <header className="w-full bg-transparent border-b border-slate-200/60 dark:border-slate-800/80 transition-colors duration-200">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex flex-wrap md:flex-nowrap items-center gap-x-2 sm:gap-x-3.5 md:gap-x-4 gap-y-2.5 md:gap-y-3 py-3 md:py-0 md:h-[84px]">
          {/* 1. Brand Logo Row (Row 1 full-width on mobile; inline on md+) */}
          <div className="order-1 w-full md:w-auto flex items-center justify-between shrink-0">
            <Link
              to="/"
              className="flex items-center gap-1 sm:gap-2 group shrink-0 select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
              aria-label="OyoPasal Home"
            >
              {/* Vintage Heritage Brand Logo Lockup: OYO plaque + Pasal. wordmark + vintage compass pin */}
              <BrandLogo variant="header" height={48} />

              {/* Accessibility and telemetry fallback tokens: OYO Pasal. oyoPin3d oyoGlossHighlight */}
              <span className="sr-only">OYO Pasal.</span>
              <svg className="hidden" aria-hidden="true">
                <defs>
                  <linearGradient id="oyoPin3d">
                    <stop offset="0%" stopColor="#1B4332" />
                    <stop offset="100%" stopColor="#00875A" />
                  </linearGradient>
                  <linearGradient id="oyoGlossHighlight">
                    <stop offset="0%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>
              </svg>
            </Link>
          </div>

          {/* 2. Delivery Location Selector (Desktop/Tablet) */}
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            aria-label={t('header.selectLocation')}
            title={t('header.selectLocation')}
            className="hidden md:flex order-3 md:order-2 items-center gap-2.5 px-3 py-1.5 rounded-[12px] bg-[#F0F7F4] dark:bg-slate-800/90 hover:bg-[#e3f0ea] dark:hover:bg-slate-800 border border-[#d6ebe1] dark:border-slate-700 text-left transition-colors shrink-0 cursor-pointer h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] bg-[#00875A] text-white flex items-center justify-center shrink-0 shadow-2xs">
              <MapPin className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="flex flex-col min-w-0 flex-1 pr-1">
              <span className="text-[10px] font-bold text-[#6B7280] dark:text-slate-400 leading-tight whitespace-nowrap">
                DELIVERING TO
              </span>
              <span className="text-[13px] font-bold text-[#111827] dark:text-slate-100 truncate leading-tight mt-0.5 max-w-[120px] sm:max-w-[150px] xl:max-w-[190px]">
                {currentAddress ? `${currentAddress.title} – ${currentAddress.area}` : 'Select Location'}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-slate-400 shrink-0" />
          </button>

          {/* 3. Central Search Bar */}
          <HeaderSearchBar language={language} formatPrice={formatPrice} t={t} />

          {/* 4. BECOME A Seller Pill CTA (positioned directly between search input and right action icons) */}
          <Link
            to="/become-seller"
            onClick={() => setBecomeSellerModalOpen(true)}
            aria-label="Become a Seller"
            className="order-5 md:order-4 hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#d1fae5] dark:hover:bg-emerald-900/60 border border-emerald-200/90 dark:border-emerald-800/80 shadow-xs hover:shadow-sm hover:shadow-emerald-900/10 transition-all shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A] h-11"
          >
            {/* Circular soft-green icon container (#D1FAE5) with emerald storefront icon (#00875A) */}
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#D1FAE5] dark:bg-emerald-900/80 text-[#00875A] dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Store className="w-4 h-4 stroke-[2.2]" />
            </div>

            {/* Center Text Stack */}
            <div className="flex flex-col text-left leading-none pr-0.5">
              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-700/80 dark:text-emerald-400/90 leading-none">
                BECOME A
              </span>
              <span className="text-[13px] font-bold text-[#111827] dark:text-slate-100 leading-tight mt-0.5">
                Seller
              </span>
            </div>

            {/* Subtle right-pointing chevron */}
            <ChevronRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          {/* 5. Right-Side Action Icons (Mobile Row 2: Location + Action Icons; Desktop: right actions) */}
          <div className="order-2 md:order-5 w-full md:w-auto ml-auto md:ml-0 flex items-center justify-between md:justify-end gap-2 md:gap-3 shrink-0 select-none">
            {/* 0a. Compact Location Selector (Mobile Row 2 Left, flex-1 min-w-0) */}
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              aria-label={t('header.selectLocation')}
              title={t('header.selectLocation')}
              data-testid="mobile-header-location"
              className="md:hidden flex-1 min-w-0 flex items-center gap-2 px-2.5 py-1.5 rounded-[12px] bg-[#F0F7F4] dark:bg-[#1E293B] hover:bg-[#e3f0ea] dark:hover:bg-slate-800 border border-[#d6ebe1] dark:border-slate-700 text-left transition-colors cursor-pointer h-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
            >
              <div className="w-7 h-7 rounded-[8px] bg-[#00875A] text-white flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[9px] font-bold text-[#6B7280] dark:text-slate-400 leading-none whitespace-nowrap">
                  DELIVERING TO
                </span>
                <span className="text-[12px] font-bold text-[#111827] dark:text-slate-100 truncate leading-tight mt-0.5">
                  {currentAddress ? `${currentAddress.title} – ${currentAddress.area}` : 'Select Location'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-slate-400 shrink-0" />
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 shrink-0">
              {/* 0b. Theme Toggle (Desktop Header; Mobile moves into Account/Profile) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.92 }}
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? t('header.lightTheme') : t('header.darkTheme')}
                title={theme === 'dark' ? t('header.lightTheme') : t('header.darkTheme')}
                data-testid="customer-theme-toggle"
                className="hidden md:inline-flex w-10 h-10 lg:w-11 lg:h-11 rounded-[12px] items-center justify-center bg-[#F3F4F6] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#111827] dark:text-amber-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 stroke-[1.9]" />
                ) : (
                  <Moon className="w-5 h-5 text-[#111827] stroke-[1.8] dark:text-slate-100" />
                )}
              </motion.button>

              {/* 1. Wishlist */}
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.92 }}>
                <Link
                  to="/account?tab=wishlist"
                  aria-label={`Wishlist with ${wishlistIds.length} items`}
                  title={wishlistIds.length > 0 ? `Wishlist (${wishlistIds.length} items)` : 'Wishlist'}
                  className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-[12px] flex items-center justify-center bg-[#F3F4F6] dark:bg-[#1E293B] hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
                >
                  <Heart
                    className={`w-5 h-5 stroke-[1.8] transition-colors ${wishlistIds.length > 0
                        ? 'fill-[#EA2825] text-[#EA2825]'
                        : 'text-[#111827] dark:text-slate-100'
                      }`}
                  />
                  <AnimatePresence>
                    {wishlistIds.length > 0 && (
                      <motion.span
                        key={wishlistIds.length}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: [1, 1.25, 1], opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                        className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#EA2825] text-white font-black text-[11px] leading-none flex items-center justify-center border-2 border-white dark:border-[#0F172A] tabular-nums shadow-xs"
                      >
                        {wishlistIds.length}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </motion.div>

              {/* 2. User Profile */}
              {!user ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setLoginModalOpen(true)}
                  aria-label={t('header.login')}
                  title={t('header.login')}
                  className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-[12px] flex items-center justify-center bg-[#F3F4F6] dark:bg-[#1E293B] hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
                >
                  <User className="w-5 h-5 text-[#111827] dark:text-slate-100 stroke-[1.8]" />
                </motion.button>
              ) : (
                <UserMenuDropdown
                  user={user}
                  currentSeller={currentSeller}
                  wishlistCount={wishlistIds.length}
                  unreadCount={unreadCount}
                  unreadMsgCount={unreadMsgCount}
                  theme={theme}
                  language={language}
                  isOpen={userMenuOpen}
                  onToggle={() => {
                    setUserMenuOpen((prev) => !prev);
                  }}
                  onClose={() => setUserMenuOpen(false)}
                  onToggleTheme={toggleTheme}
                  onToggleLanguage={toggleLanguage}
                  onOpenBecomeSeller={() => setBecomeSellerModalOpen(true)}
                  onLogout={logoutCustomer}
                  t={t}
                />
              )}

              {/* 3. Shopping Cart */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setCartDrawerOpen(true)}
                aria-label={`Shopping cart with ${totalItems} items, total ${formatPrice(cartTotal)}`}
                title={`Shopping cart (${totalItems} items)`}
                className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-[12px] bg-[#00875A] hover:bg-[#00734c] text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm shadow-[#00875A]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
              >
                <ShoppingBag className="w-5 h-5 text-white stroke-[2]" />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: [1, 1.25, 1], opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#FACC15] text-[#111827] font-black text-[11px] leading-none flex items-center justify-center border-2 border-white dark:border-[#0F172A] tabular-nums shadow-xs dark:text-slate-100"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
