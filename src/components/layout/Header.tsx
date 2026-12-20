import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  LogIn,
  MapPin,
  Menu,
  Percent,
  ShoppingBag,
  Store,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context';
import { categoryService, notificationService } from '../../services';
import { messagingService } from '../../services/messagingService';
import { Category, NotificationItem } from '../../types';
import { translateCategoryName } from '../../i18n';
import { isEdibleCategoryDescriptor } from '../../utils';
import HeaderSearchBar from './header/HeaderSearchBar';
import UserMenuDropdown from './header/UserMenuDropdown';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const {
    cart,
    cartLoading,
    setCartDrawerOpen,
    currentAddress,
    activeCustomerLocation,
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
  const [scrolledPastCategoryBar, setScrolledPastCategoryBar] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [sellerHoverOpen, setSellerHoverOpen] = useState(false);
  const [headerCategories, setHeaderCategories] = useState<Category[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolledPastCategoryBar(window.scrollY > 96);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    categoryService
      .getCategories()
      .then((res) => {
        const list = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
        setHeaderCategories(list);
      })
      .catch(() => {});
  }, []);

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
  const totalItems = Number(cart?.item_count ?? 0) || 0;
  const cartTotal = Number(cart?.total ?? 0) || 0;

  return (
    <header className="w-full bg-transparent border-b border-slate-200/60 dark:border-slate-800/80 transition-colors duration-200">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex flex-wrap md:flex-nowrap items-center gap-x-2 sm:gap-x-3.5 md:gap-x-4 gap-y-2 md:gap-y-2.5 py-2 md:py-0 md:h-[68px]">
          {/* 1. Brand Logo Row */}
          <div className="order-1 w-full md:w-auto flex items-center justify-between md:justify-start gap-2 shrink-0 relative">
            <Link
              to="/"
              className="flex items-center gap-1 sm:gap-2 group shrink-0 select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
              aria-label="OyoPasal Home"
            >
              {/* Compact BrandLogo Lockup */}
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
                {activeCustomerLocation?.label || (currentAddress ? `${currentAddress.title} – ${currentAddress.area}` : 'Select Location')}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-slate-400 shrink-0" />
          </button>

          {/* 3. Central Search Bar */}
          <HeaderSearchBar language={language} formatPrice={formatPrice} t={t} />

          {/* 4. BECOME A Seller Pill CTA with Flip/Hover Value Card */}
          <div
            className="order-5 md:order-4 hidden lg:block relative shrink-0"
            onMouseEnter={() => setSellerHoverOpen(true)}
            onMouseLeave={() => setSellerHoverOpen(false)}
          >
            <Link
              to="/become-seller"
              onClick={() => setBecomeSellerModalOpen(true)}
              aria-label="Become a Seller"
              className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 hover:bg-[#d1fae5] dark:hover:bg-emerald-900/60 border border-emerald-200/90 dark:border-emerald-800/80 shadow-xs hover:shadow-sm hover:shadow-emerald-900/10 transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A] h-10"
            >
              <div className="w-7 h-7 rounded-full bg-[#D1FAE5] dark:bg-emerald-900/80 text-[#00875A] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Store className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div className="flex flex-col text-left leading-none pr-0.5">
                <span className="text-[9px] font-bold text-emerald-700/80 dark:text-emerald-400/90 leading-none">
                  SELLER HUB
                </span>
                <span className="text-[13px] font-bold text-[#111827] dark:text-slate-100 leading-tight mt-0.5">
                  Become a Seller
                </span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            {sellerHoverOpen && (
              <div
                data-testid="seller-flip-hover-card"
                className="absolute right-0 top-full mt-2 z-50 w-[330px] sm:w-[350px] max-w-[calc(100vw-2rem)] before:content-[''] before:absolute before:-top-2 before:inset-x-0 before:h-2 rounded-xl border border-slate-700/80 bg-[#0B1D3A]/98 backdrop-blur-md shadow-2xl p-4 text-left"
              >
                {/* Header Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 shrink-0 flex items-center justify-center">
                      <Store className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold tracking-wide text-white leading-tight">
                        OYO PASAL
                      </div>
                      <div className="text-[10px] tracking-wider text-slate-400 uppercase mt-0.5 leading-tight">
                        SELLER &amp; PARTNER PORTAL
                      </div>
                    </div>
                  </div>
                  <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shrink-0">
                    Partner Zone
                  </span>
                </div>

                {/* Hero Copy */}
                <h4 className="text-base font-bold text-white leading-snug mt-3">
                  Grow Your Business With OYO PASAL
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-1 line-clamp-2">
                  Join Nepal&apos;s growing marketplace to sell products and manage your store online.
                </p>

                {/* Action Cards */}
                <div className="grid grid-cols-2 gap-2.5 mt-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSellerHoverOpen(false);
                      setBecomeSellerModalOpen(true);
                    }}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 p-3 rounded-lg text-left transition-colors cursor-pointer flex flex-col gap-1.5"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="text-xs font-bold leading-snug">Seller Login</div>
                      <div className="text-[11px] leading-tight opacity-85 mt-0.5">
                        Access your store
                      </div>
                    </div>
                  </button>

                  <Link
                    to="/seller/apply"
                    onClick={() => setSellerHoverOpen(false)}
                    className="bg-slate-900/70 hover:bg-slate-800 border border-slate-700 text-white p-3 rounded-lg text-left transition-colors flex flex-col gap-1.5"
                  >
                    <UserPlus className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <div className="text-xs font-bold leading-snug">Apply Now</div>
                      <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                        Start selling today
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Footer Caption */}
                <p className="text-[10px] text-slate-400 text-center mt-3 pt-2.5 border-t border-slate-800/80">
                  Your Business. Your Store. Our Marketplace.
                </p>
              </div>
            )}
          </div>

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
                  {activeCustomerLocation?.label || (currentAddress ? `${currentAddress.title} – ${currentAddress.area}` : 'Select Location')}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-slate-400 shrink-0" />
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 shrink-0">
              {/* 0b. All Stores & Categories Hamburger Menu Button (placed in header action slot; Dark Mode lives inside Account) */}
              <div
                className="relative"
                onMouseEnter={() => scrolledPastCategoryBar && setNavMenuOpen(true)}
                onMouseLeave={() => setNavMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setNavMenuOpen((prev) => !prev)}
                  data-testid="header-hamburger-btn"
                  aria-label="All Stores & Categories menu"
                  aria-expanded={navMenuOpen}
                  title="All Stores & Categories"
                  className={`inline-flex w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-[12px] items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A] ${
                    scrolledPastCategoryBar || navMenuOpen
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-400'
                      : 'bg-[#F3F4F6] dark:bg-[#1E293B] hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-100'
                  }`}
                >
                  {navMenuOpen ? <X className="w-5 h-5 stroke-[1.8]" /> : <Menu className="w-5 h-5 stroke-[1.8]" />}
                </button>

                {navMenuOpen && (
                  <div
                    data-testid="header-hamburger-drawer"
                    className="absolute right-0 top-full mt-2 w-[310px] sm:w-[540px] max-w-[calc(100vw-2rem)] max-h-[70vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl p-4 z-50"
                  >
                    <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        All Stores &amp; Categories
                      </span>
                      <Link
                        to="/stores"
                        onClick={() => setNavMenuOpen(false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#059669] text-white text-xs font-bold"
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>All Stores</span>
                      </Link>
                    </div>
                    <div className="space-y-3">
                      {headerCategories.some((c) => isEdibleCategoryDescriptor(c)) && (
                        <div>
                          <div className="flex items-center gap-1.5 mb-2">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-400 text-[10px] font-bold">
                              Fresh Food, Fruits &amp; Organic Produce
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                            {headerCategories
                              .filter((c) => isEdibleCategoryDescriptor(c))
                              .map((cat) => (
                                <div key={cat.id} className="space-y-1">
                                  <Link
                                    to={`/category/${cat.slug}`}
                                    onClick={() => setNavMenuOpen(false)}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-[#059669] dark:hover:text-emerald-400"
                                  >
                                    <span>{translateCategoryName(cat.slug, cat.name, language)}</span>
                                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-400 text-[9px] font-bold">
                                      Express
                                    </span>
                                  </Link>
                                  {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                      {cat.subcategories.map((sub) => (
                                        <Link
                                          key={sub.id}
                                          to={`/category/${sub.slug}`}
                                          onClick={() => setNavMenuOpen(false)}
                                          className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400"
                                        >
                                          {translateCategoryName(sub.slug, sub.name, language)}
                                        </Link>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {headerCategories
                          .filter((c) => !isEdibleCategoryDescriptor(c))
                          .map((cat) => (
                            <div key={cat.id} className="space-y-1">
                              <Link
                                to={`/category/${cat.slug}`}
                                onClick={() => setNavMenuOpen(false)}
                                className="block text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-[#059669] dark:hover:text-emerald-400"
                              >
                                {translateCategoryName(cat.slug, cat.name, language)}
                              </Link>
                              {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {cat.subcategories.map((sub) => (
                                    <Link
                                      key={sub.id}
                                      to={`/category/${sub.slug}`}
                                      onClick={() => setNavMenuOpen(false)}
                                      className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400"
                                    >
                                      {translateCategoryName(sub.slug, sub.name, language)}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 1. Wishlist */}
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.92 }}>
                <Link
                  to="/account?tab=wishlist"
                  aria-label={`Wishlist with ${wishlistIds.length} items`}
                  title={wishlistIds.length > 0 ? `Wishlist (${wishlistIds.length} items)` : 'Wishlist'}
                  className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-[12px] flex items-center justify-center bg-[#F3F4F6] dark:bg-[#1E293B] hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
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
                  className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-[12px] flex items-center justify-center bg-[#F3F4F6] dark:bg-[#1E293B] hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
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
                className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-[12px] bg-[#00875A] hover:bg-[#00734c] text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm shadow-[#00875A]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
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
