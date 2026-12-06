import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bike,
  ChevronDown,
  ChevronRight,
  Heart,
  Languages,
  LogIn,
  LogOut,
  MapPin,
  MessageSquare,
  Moon,
  Package,
  Shield,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { TranslatorFn } from '../../../i18n';
import { Language, ThemeMode, UserProfile, Vendor } from '../../../types';
import { isUserAdmin, isUserRider, isUserVendor } from '../../../utils';

interface UserMenuDropdownProps {
  user: UserProfile;
  currentSeller: Vendor | null;
  wishlistCount: number;
  unreadCount: number;
  unreadMsgCount?: number;
  theme: ThemeMode;
  language: Language;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onOpenBecomeSeller: () => void;
  onLogout: () => void;
  t: TranslatorFn;
}

export default function UserMenuDropdown({
  user,
  currentSeller,
  wishlistCount,
  unreadCount,
  unreadMsgCount = 0,
  theme,
  language,
  isOpen,
  onToggle,
  onClose,
  onToggleTheme,
  onToggleLanguage,
  onOpenBecomeSeller,
  onLogout,
  t,
}: UserMenuDropdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isSeller = isUserVendor(user, currentSeller);
  const isAdmin = isUserAdmin(user);
  const isRider = isUserRider(user);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div ref={containerRef} className="relative">
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.92 }}
        onClick={onToggle}
        aria-label="Account menu"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title={user.full_name}
        className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-[12px] flex items-center justify-center bg-[#F3F4F6] hover:bg-slate-200/80 border border-transparent text-[#111827] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00875A]"
      >
        <User className="w-5 h-5 text-[#111827] stroke-[1.8]" />
        {/* Subtle active status indicator dot */}
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#00875A] ring-2 ring-white" />
      </motion.button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50"
        >
          <div className="px-4 py-2.5 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-900">{user.full_name}</p>
            <p className="text-xs text-slate-500 truncate">{user.phone || user.email}</p>
          </div>
          <div className="py-1">
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-700" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-500" />
                )}
                <span>{theme === 'dark' ? t('header.lightTheme') : t('header.darkTheme')}</span>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded tabular-nums">
                {theme}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Languages className="w-4 h-4 text-emerald-500" />
                <span>{t('header.languageLabel')}</span>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">
                {language === 'en' ? 'English' : 'नेपाली'}
              </span>
            </button>
            <Link
              to="/account?tab=orders"
              onClick={onClose}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium"
            >
              <Package className="w-4 h-4 text-slate-400" />
              <span>{t('header.myOrdersTracking')}</span>
            </Link>
            <Link
              to="/account?tab=messages"
              onClick={onClose}
              className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium"
            >
              <span className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-slate-400" />
                <span>{language === 'ne' ? 'पसल सन्देशहरू' : 'Store Messages'}</span>
              </span>
              {unreadMsgCount > 0 && (
                <span className="text-xs font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full tabular-nums">
                  {unreadMsgCount}
                </span>
              )}
            </Link>
            <Link
              to="/account?tab=addresses"
              onClick={onClose}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium"
            >
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{t('header.deliveryAddresses')}</span>
            </Link>
            <Link
              to="/account?tab=wishlist"
              onClick={onClose}
              className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-slate-400" />
                <span>{t('header.savedWishlist')}</span>
              </span>
              {wishlistCount > 0 && (
                <span className="text-xs font-bold text-emerald-600 tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link
              to="/account?tab=notifications"
              onClick={onClose}
              className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium"
            >
              <span className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-slate-400" />
                <span>{t('header.notifications')}</span>
              </span>
              {unreadCount > 0 && (
                <span className="text-xs font-bold bg-amber-400/20 text-amber-600 px-2 py-0.5 rounded-full tabular-nums">
                  {t('header.newCount', { count: unreadCount })}
                </span>
              )}
            </Link>
            <Link
              to="/account?tab=profile"
              onClick={onClose}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium"
            >
              <User className="w-4 h-4 text-slate-400" />
              <span>{t('header.accountSettings')}</span>
            </Link>

            <div className="border-t border-slate-100 mt-1.5 pt-2 px-2">
              {isSeller ? (
                <>
                  <span className="text-xs font-extrabold text-slate-400 px-2 block mb-1">
                    {t('header.sellerMerchantAccess')}
                  </span>
                  <Link
                    to="/seller"
                    onClick={onClose}
                    className="w-full flex items-center justify-between p-2 rounded-xl bg-emerald-50 text-emerald-950 font-bold text-xs hover:bg-emerald-100 transition-colors text-left mb-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Store className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="truncate">
                        <span className="block truncate font-bold text-slate-900">
                          {user.vendor?.business_name || currentSeller?.name || 'My Store'}
                        </span>
                        <span className="text-xs text-emerald-700 font-semibold">
                          {t('header.storeDashboardAdd')}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0" />
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBecomeSeller();
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900 transition-colors text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <Store className="w-3.5 h-3.5 text-emerald-700" />
                    </div>
                    <div>
                      <span className="block font-bold text-slate-900 group-hover:text-emerald-900">
                        {t('header.becomeSeller')}
                      </span>
                      <span className="text-xs text-slate-400 block font-normal">
                        Open a store & sell on OyoPasal
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-transform group-hover:translate-x-0.5" />
                </button>
              )}

              {(isAdmin || isRider) && (
                <div className={`grid ${isAdmin && isRider ? 'grid-cols-2' : 'grid-cols-1'} gap-1.5 mt-2 pt-2 border-t border-slate-100`}>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={onClose}
                      className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                    >
                      <Shield className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Admin</span>
                    </Link>
                  )}
                  {isRider && (
                    <Link
                      to="/rider"
                      onClick={onClose}
                      className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                    >
                      <Bike className="w-3.5 h-3.5 text-amber-500" />
                      <span>Rider</span>
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 mt-1.5 pt-1.5 px-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-2 py-2 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('header.signOut')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
