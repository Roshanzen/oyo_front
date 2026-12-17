import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquare,
  Package,
  PlusCircle,
  RefreshCw,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Truck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import ProductGalleryModal from '../../components/seller/ProductGalleryModal';
import SellerAddProductTab from '../../components/seller/SellerAddProductTab';
import SellerAuthView from '../../components/seller/SellerAuthView';
import SellerCatalogTab from '../../components/seller/SellerCatalogTab';
import SellerCustomersTab from '../../components/seller/SellerCustomersTab';
import SellerDashboardOverview from '../../components/seller/SellerDashboardOverview';
import SellerEarningsTab from '../../components/seller/SellerEarningsTab';
import SellerLedgerTab from '../../components/seller/SellerLedgerTab';
import SellerMarketingTab from '../../components/seller/SellerMarketingTab';
import { SellerMessagesTab } from '../../components/seller/SellerMessagesTab';
import SellerOrdersTab from '../../components/seller/SellerOrdersTab';
import SellerProductEditModal from '../../components/seller/SellerProductEditModal';
import SellerReviewsTab from '../../components/seller/SellerReviewsTab';
import SellerSettingsTab from '../../components/seller/SellerSettingsTab';
import StoreProfileSetupTab from '../../components/seller/StoreProfileSetupTab';
import SellerVariantsModal from '../../components/seller/SellerVariantsModal';
import SellerVisualSummary from '../../components/seller/SellerVisualSummary';
import { sellerService } from '../../services/sellerService';
import { messagingService } from '../../services/messagingService';
import { SellerTab, useSellerPortal } from '../../hooks/useSellerPortal';
import { resolveMediaUrl } from '../../utils';

export default function SellerPortalPage() {
  const navigate = useNavigate();
  const s = useSellerPortal();
  const [variantsModalProduct, setVariantsModalProduct] = useState<any>(null);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [vendorUnreadCount, setVendorUnreadCount] = useState<number>(0);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [syncCount, setSyncCount] = useState<number>(0);
  const [logoImgError, setLogoImgError] = useState<boolean>(false);

  const vendorLogoRaw = (s.storeProfile || s.currentSeller)?.logo_url || '';
  useEffect(() => {
    setLogoImgError(false);
  }, [vendorLogoRaw]);

  useEffect(() => {
    if (!s.currentSeller?.id) return;
    messagingService
      .getUnreadCount('vendor')
      .then((res) => {
        setVendorUnreadCount(res?.vendor_unread ?? 0);
      })
      .catch(() => {});
  }, [s.currentSeller?.id, s.activeTab === 'messages']);

  if (!s.currentSeller) {
    return (
      <SellerAuthView
        loginLoading={s.loginLoading}
        customStoreId={s.customStoreId}
        customPassword={s.customPassword}
        customLoginError={s.customLoginError}
        customLoginErrorCode={s.customLoginErrorCode}
        language={s.language}
        t={s.t}
        onCustomLogin={s.handleCustomLogin}
        onChangeStoreId={s.setCustomStoreId}
        onChangePassword={s.setCustomPassword}
        onOpenBecomeSeller={() => navigate('/become-seller')}
      />
    );
  }

  const effectiveVendor = s.storeProfile || s.currentSeller;
  const isApproved = Boolean(
    effectiveVendor.is_verified ||
    effectiveVendor.verified ||
    effectiveVendor.is_approved ||
    String(effectiveVendor.status).toUpperCase() === 'APPROVED' ||
    String(effectiveVendor.approval_status).toLowerCase() === 'approved'
  );
  const approvalStatus = isApproved ? 'approved' : String(effectiveVendor.approval_status || effectiveVendor.status || 'pending').toLowerCase();
  const safeProducts = Array.isArray(s.sellerProducts) ? s.sellerProducts : [];
  const safeOrders = Array.isArray(s.sellerOrders) ? s.sellerOrders : [];
  const safeReviews = Array.isArray(s.sellerReviews) ? s.sellerReviews : [];

  const lowStockItems = safeProducts.filter((p) => p && (p.stock <= (p.low_stock_threshold ?? 5) || !p.in_stock));
  const healthyItems = safeProducts.filter((p) => p && (p.stock > (p.low_stock_threshold ?? 5) && p.in_stock));
  const activeOrdersList = safeOrders.filter((o) =>
    o && ['ORDER_PLACED', 'CONFIRMED_BY_VENDOR', 'PACKED_BY_VENDOR'].includes(o.status)
  );
  const newestActiveOrder = activeOrdersList[0];

  const storeFirstLetter = (effectiveVendor.name || 'S').trim().charAt(0).toUpperCase();
  const resolvedVendorLogo = effectiveVendor.logo_url?.trim() ? resolveMediaUrl(effectiveVendor.logo_url) : '';
  const customerStoreUrl = effectiveVendor.slug
    ? `/stores/${effectiveVendor.slug}`
    : effectiveVendor.id
      ? `/stores/${effectiveVendor.id}`
      : '/';

  const handleSync = async () => {
    setSyncCount((c) => c + 1);
    await s.syncAllSellerData();
    messagingService
      .getUnreadCount('vendor')
      .then((res) => {
        setVendorUnreadCount(res?.vendor_unread ?? 0);
      })
      .catch(() => {});
  };

  const navItems: {
    id: SellerTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: React.ReactNode;
  }[] = [
      {
        id: 'analytics',
        label: s.language === 'ne' ? 'ड्यासबोर्ड' : 'Dashboard',
        icon: LayoutDashboard,
      },
      {
        id: 'products',
        label: s.language === 'ne' ? 'सामानहरू' : 'Products',
        icon: Package,
        badge: lowStockItems.length > 0 ? (
          <span className="text-[11px] bg-rose-50 text-rose-600 border border-rose-200 tabular-nums px-2 py-0.5 rounded-full font-semibold">
            {lowStockItems.length}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400 tabular-nums font-medium">
            {safeProducts.length}
          </span>
        ),
      },
      {
        id: 'orders',
        label: s.language === 'ne' ? 'अर्डरहरू' : 'Orders',
        icon: ShoppingBag,
        badge: activeOrdersList.length > 0 ? (
          <span className="text-[11px] bg-amber-50 text-amber-700 border border-amber-200 tabular-nums px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
            <Bell className="w-2.5 h-2.5 text-amber-600" />
            <span>{activeOrdersList.length}</span>
          </span>
        ) : (
          <span className="text-[11px] text-slate-400 tabular-nums font-medium">
            {safeOrders.length}
          </span>
        ),
      },
      {
        id: 'ledger',
        label: s.language === 'ne' ? 'मौज्दात / इन्भेन्टरी' : 'Inventory',
        icon: ClipboardList,
      },
      {
        id: 'profile',
        label: s.language === 'ne' ? 'पसल व्यवस्थापन' : 'Store Management',
        icon: Store,
      },
      {
        id: 'customers',
        label: s.language === 'ne' ? 'ग्राहकहरू' : 'Customers',
        icon: Users,
      },
      {
        id: 'earnings',
        label: s.language === 'ne' ? 'आम्दानी र भुक्तानी' : 'Earnings & Payments',
        icon: Wallet,
      },
      {
        id: 'marketing',
        label: s.language === 'ne' ? 'मार्केटिङ र छुट' : 'Marketing',
        icon: Megaphone,
      },
      {
        id: 'delivery',
        label: s.language === 'ne' ? 'डेलिभरी' : 'Delivery',
        icon: Truck,
      },
      {
        id: 'reports',
        label: s.language === 'ne' ? 'रिपोर्टहरू' : 'Reports',
        icon: BarChart3,
      },
      {
        id: 'add',
        label: s.language === 'ne' ? 'नयाँ सामान थप्नुहोस्' : 'Add Product',
        icon: PlusCircle,
      },
      {
        id: 'messages',
        label: s.language === 'ne' ? 'ग्राहक सन्देश' : 'Messages',
        icon: MessageSquare,
        badge: vendorUnreadCount > 0 ? (
          <span className="text-[11px] bg-[#059669] text-white tabular-nums px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>{vendorUnreadCount}</span>
          </span>
        ) : null,
      },
      {
        id: 'reviews',
        label: s.language === 'ne' ? 'ग्राहक समीक्षा' : 'Reviews',
        icon: Star,
        badge: safeReviews.length > 0 ? (
          <span className="text-[11px] text-slate-400 tabular-nums font-medium">
            {safeReviews.length}
          </span>
        ) : null,
      },
      {
        id: 'settings',
        label: s.language === 'ne' ? 'खाता र सेटिङ' : 'Account & Settings',
        icon: Settings,
      },
    ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col justify-between min-h-full">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Top Store Identity Card */}
        <div className="mb-2.5 p-2.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#059669] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
              {resolvedVendorLogo && !logoImgError ? (
                <img
                  src={resolvedVendorLogo}
                  alt={effectiveVendor.name}
                  onError={() => setLogoImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                storeFirstLetter
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-bold text-slate-900 truncate" title={effectiveVendor.name}>
                {effectiveVendor.name}
              </h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-[#059669] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>{isApproved ? (s.language === 'ne' ? 'प्रमाणित विक्रेता' : 'Verified Vendor') : approvalStatus}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-200/70 flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
            <span className={`w-2 h-2 rounded-full ${s.storeOnline ? 'bg-[#059669] animate-pulse' : 'bg-amber-500'}`} />
            <span>
              {s.storeOnline
                ? (s.language === 'ne' ? 'पसल अनलाइन छ' : 'Store Online')
                : (s.language === 'ne' ? 'पसल रोकिएको' : 'Store Paused')}
            </span>
          </div>
        </div>

        {/* Vertically Scrollable Navigation */}
        <nav
          aria-label="Vendor sections"
          className="flex-1 overflow-y-auto overflow-x-hidden sidebar-scroll scroll-smooth overscroll-contain space-y-1 py-1 pr-0.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = s.activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  s.setActiveTab(item.id);
                  if (isMobile) setMobileNavOpen(false);
                }}
                className={`w-full rounded-xl px-3.5 py-2 text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] ${
                  isActive
                    ? 'bg-[#059669] text-white font-semibold shadow-sm shadow-emerald-600/20'
                    : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sidebar Quick Actions */}
      <div className="mt-2 pt-2.5 pb-3 border-t border-slate-100 flex flex-col gap-1 shrink-0">
        <button
          type="button"
          onClick={handleSync}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer text-left"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 shrink-0 ${s.loadingProducts ? 'animate-spin' : ''}`} />
          <span>{s.language === 'ne' ? 'डाटा सिंक गर्नुहोस्' : 'Sync'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            s.logoutSeller();
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>{s.t('header.signOut')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)] md:min-h-[calc(100vh-76px)] font-sans antialiased tracking-tight bg-[#F8FAFC] text-slate-900 transition-colors">
      {/* Mobile Top Navigation Bar (screens < lg) */}
      <div className="lg:hidden sticky top-16 z-30 flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#059669] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
            {resolvedVendorLogo && !logoImgError ? (
              <img
                src={resolvedVendorLogo}
                alt={effectiveVendor.name}
                onError={() => setLogoImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              storeFirstLetter
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-bold text-slate-900 truncate">
              {effectiveVendor.name}
            </h2>
            <span className="text-[11px] font-semibold text-[#059669] block truncate">
              {navItems.find((i) => i.id === s.activeTab)?.label || 'Dashboard'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/"
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#059669]" />
            <span>Shop</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
            aria-label="Open Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-[270px] max-w-[85vw] bg-white border-r border-slate-200/80 z-50 flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-500">
                {s.language === 'ne' ? 'विक्रेता मेनु' : 'Vendor Portal'}
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-hidden sidebar-scroll overscroll-contain px-3.5 py-3.5">
              {renderSidebarContent(true)}
            </div>
          </div>
        </div>
      )}

      {/* Two-Column App Shell */}
      <div className="flex flex-1 w-full">
        {/* Left Vertical Sidebar (Desktop) */}
        <aside className="w-64 shrink-0 sticky top-0 h-screen bg-white border-r border-slate-200/80 hidden lg:flex flex-col px-3.5 py-3.5 select-none">
          {renderSidebarContent(false)}
        </aside>

        {/* Right Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {s.dashboardError && (
            <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{s.dashboardError}</span>
              </div>
              <button
                type="button"
                onClick={handleSync}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {!isApproved && (
            <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm text-amber-900">
                  {s.language === 'ne'
                    ? `पसल स्थिति: ${approvalStatus.toUpperCase()} — एडमिन स्वीकृति बाँकी छ`
                    : `Store Status: ${approvalStatus.toUpperCase()} — Admin Approval Required`}
                </h3>
                <p className="text-xs text-amber-800 mt-1">
                  {s.language === 'ne'
                    ? 'ग्राहक पसलमा नयाँ सामान प्रकाशित गर्न र अर्डर व्यवस्थापन गर्न सुपर एडमिन कन्सोल (/admin) बाट स्वीकृति आवश्यक छ।'
                    : 'Publishing new products and updating live fulfillments require approval from the Admin Console (/admin).'}
                </p>
              </div>
            </div>
          )}

          {/* Active Order Callout Banner */}
          {s.activeTab !== 'orders' && activeOrdersList.length > 0 && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#059669] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">
                    {s.language === 'ne'
                      ? `${activeOrdersList.length} नयाँ ग्राहक अर्डर प्राप्त भयो`
                      : `${activeOrdersList.length} Active Customer Order(s) Ready for Action`}
                  </h3>
                  <p className="text-xs text-[#047857] mt-0.5 truncate">
                    {newestActiveOrder
                      ? `Latest: ${newestActiveOrder.order_number} · ${newestActiveOrder.customer_name} (${newestActiveOrder.customer_area}) · ${Array.isArray(newestActiveOrder.items) ? newestActiveOrder.items.map((i) => `${i.quantity}x ${i.product_name}`).join(', ') : ''}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => s.setActiveTab('orders')}
                className="px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs shadow-xs transition-colors shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{s.language === 'ne' ? 'अर्डर हेर्नुहोस्' : 'View & Pack Orders'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {s.activeTab === 'analytics' && (
            <div className="space-y-6">
              <SellerDashboardOverview
                vendorId={effectiveVendor.id}
                vendorName={effectiveVendor.name}
                stats={s.dashboardStats}
                orders={safeOrders}
                formatPrice={s.formatPrice}
                onNavigateTab={(tab) => s.setActiveTab(tab)}
              />
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-slate-900">{s.t('seller.readyExpand')}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{s.t('seller.readyExpandSub')}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => s.setActiveTab('add')}
                    className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{s.t('seller.addNow')}</span>
                  </button>
                  <Link
                    to="/"
                    className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors"
                  >
                    {s.t('seller.viewCustomerStore')}
                  </Link>
                </div>
              </div>
            </div>
          )}

          {s.activeTab === 'add' && (
            <SellerAddProductTab
              effectiveVendor={effectiveVendor}
              categories={Array.isArray(s.categories) ? s.categories : []}
              loadingCategories={s.loadingCategories}
              lastAddedProduct={s.lastAddedProduct}
              productName={s.productName}
              setProductName={s.setProductName}
              categorySlug={s.categorySlug}
              setCategorySlug={s.setCategorySlug}
              unit={s.unit}
              setUnit={s.setUnit}
              originalPrice={s.originalPrice}
              setOriginalPrice={s.setOriginalPrice}
              discountedPrice={s.discountedPrice}
              setDiscountedPrice={s.setDiscountedPrice}
              stockCount={s.stockCount}
              setStockCount={s.setStockCount}
              isOrganic={s.isOrganic}
              setIsOrganic={s.setIsOrganic}
              unitLabel={s.unitLabel}
              setUnitLabel={s.setUnitLabel}
              isVeg={s.isVeg}
              setIsVeg={s.setIsVeg}
              prepOrHarvestNote={s.prepOrHarvestNote}
              setPrepOrHarvestNote={s.setPrepOrHarvestNote}
              placementFlags={{
                showInNearby: s.showInNearby,
                isTrending: s.isTrending,
                isNewArrival: s.isNewArrival,
                isHotDeal: s.isHotDeal,
              }}
              setPlacementFlags={(next) => {
                s.setShowInNearby(next.showInNearby);
                s.setIsTrending(next.isTrending);
                s.setIsNewArrival(next.isNewArrival);
                s.setIsHotDeal(next.isHotDeal);
              }}
              hasVariants={s.hasVariants}
              setHasVariants={s.setHasVariants}
              variantsList={Array.isArray(s.variantsList) ? s.variantsList : []}
              setVariantsList={s.setVariantsList}
              description={s.description}
              setDescription={s.setDescription}
              productBrand={s.productBrand}
              setProductBrand={s.setProductBrand}
              productSku={s.productSku}
              setProductSku={s.setProductSku}
              productOrigin={s.productOrigin}
              setProductOrigin={s.setProductOrigin}
              productVideoUrl={s.productVideoUrl}
              setProductVideoUrl={s.setProductVideoUrl}
              productMetaTitle={s.productMetaTitle}
              setProductMetaTitle={s.setProductMetaTitle}
              productMetaDescription={s.productMetaDescription}
              setProductMetaDescription={s.setProductMetaDescription}
              productStatus={s.productStatus}
              setProductStatus={s.setProductStatus}
              extraCategorySlugs={s.extraCategorySlugs}
              setExtraCategorySlugs={s.setExtraCategorySlugs}
              customImageUrl={s.customImageUrl}
              setCustomImageUrl={s.setCustomImageUrl}
              uploadingPrimaryImg={s.uploadingPrimaryImg}
              galleryUrls={Array.isArray(s.galleryUrls) ? s.galleryUrls : []}
              setGalleryUrls={s.setGalleryUrls}
              galleryUrlInput={s.galleryUrlInput}
              setGalleryUrlInput={s.setGalleryUrlInput}
              uploadingGalleryImg={s.uploadingGalleryImg}
              selectedSections={Array.isArray(s.selectedSections) ? s.selectedSections : []}
              toggleSection={s.toggleSection}
              submittingProduct={s.submittingProduct}
              language={s.language}
              formatPrice={s.formatPrice}
              t={s.t}
              onPrimaryImageUpload={s.handlePrimaryImageUpload}
              onGalleryImageUpload={s.handleGalleryImageUpload}
              onAddGalleryUrl={s.handleAddGalleryUrl}
              onSubmit={s.handleCreateProduct}
            />
          )}

          {s.activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => s.setActiveTab('add')}
                  className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
              <SellerCatalogTab
                sellerProducts={safeProducts}
                lowStockItems={lowStockItems}
                healthyItems={healthyItems}
                searchCatalogQuery={s.searchCatalogQuery}
                setSearchCatalogQuery={s.setSearchCatalogQuery}
                inventoryFilter={s.inventoryFilter}
                setInventoryFilter={s.setInventoryFilter}
                loadingProducts={s.loadingProducts}
                restockingId={s.restockingId}
                restockingAll={s.restockingAll}
                language={s.language}
                formatPrice={s.formatPrice}
                t={s.t}
                onRefresh={s.loadSellerDashboard}
                onRestock={s.handleRestock}
                onRestockAllLow={s.handleRestockAllLow}
                onToggleStock={s.handleToggleStock}
                onRequestDelete={(prod) => s.setDeleteTarget({ id: prod.id, name: prod.name })}
                onOpenGallery={(prod) => s.setGalleryModalProduct(prod)}
                onManageVariants={(prod) => setVariantsModalProduct(prod)}
                onEditProduct={(prod) => setEditingProduct(prod)}
                onUpdateProduct={s.updateLocalProduct}
                showToast={s.showToast}
              />
            </div>
          )}

          {s.activeTab === 'orders' && (
            <SellerOrdersTab
              vendorName={effectiveVendor.name}
              sellerOrders={safeOrders}
              loadingOrders={s.loadingOrders}
              ordersError={s.ordersError}
              orderStatusFilter={s.orderStatusFilter}
              setOrderStatusFilter={s.setOrderStatusFilter}
              updatingOrderId={s.updatingOrderId}
              language={s.language}
              formatPrice={s.formatPrice}
              t={s.t}
              onRefresh={() => s.loadSellerOrders()}
              onSwitchStore={() => {
                s.logoutSeller();
                navigate('/seller');
              }}
              onUpdateStatus={s.handleFulfillmentUpdate}
            />
          )}

          {s.activeTab === 'messages' && (
            <SellerMessagesTab
              vendorId={effectiveVendor.id}
              vendorName={effectiveVendor.name}
              syncTrigger={syncCount}
            />
          )}

          {s.activeTab === 'reviews' && (
            <SellerReviewsTab
              sellerReviews={safeReviews}
              reviewsAvg={s.reviewsAvg}
              reviewsLoading={s.reviewsLoading}
              reviewsError={s.reviewsError}
              language={s.language}
              t={s.t}
              onRefresh={s.loadSellerReviews}
            />
          )}

          {s.activeTab === 'ledger' && (
            <SellerLedgerTab
              movements={Array.isArray(s.movements) ? s.movements : []}
              language={s.language}
              onRefresh={s.loadMovementsAndStore}
            />
          )}

          {s.activeTab === 'profile' && (
            <StoreProfileSetupTab />
          )}

          {s.activeTab === 'customers' && (
            <SellerCustomersTab formatPrice={s.formatPrice} />
          )}

          {s.activeTab === 'earnings' && (
            <SellerEarningsTab
              formatPrice={s.formatPrice}
              showToast={s.showToast}
              sellerProducts={safeProducts}
            />
          )}

          {s.activeTab === 'marketing' && (
            <SellerMarketingTab
              sellerProducts={safeProducts}
              formatPrice={s.formatPrice}
              showToast={s.showToast}
            />
          )}

          {s.activeTab === 'delivery' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Delivery Dispatch &amp; Pickup Control</h2>
                    <p className="text-xs text-slate-500">
                      Manage out-for-delivery shipments, scheduled slots, service areas, and store pickup readiness.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => s.setActiveTab('profile')}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Configure Areas &amp; Pickup
                  </button>
                  <button
                    type="button"
                    onClick={() => s.setActiveTab('orders')}
                    className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer"
                  >
                    Open Full Dispatch Queue
                  </button>
                </div>
              </div>
              <SellerOrdersTab
                vendorName={effectiveVendor.name}
                sellerOrders={safeOrders}
                loadingOrders={s.loadingOrders}
                ordersError={s.ordersError}
                orderStatusFilter={s.orderStatusFilter}
                setOrderStatusFilter={s.setOrderStatusFilter}
                updatingOrderId={s.updatingOrderId}
                language={s.language}
                formatPrice={s.formatPrice}
                t={s.t}
                onRefresh={() => s.loadSellerOrders()}
                onSwitchStore={() => {
                  s.logoutSeller();
                  navigate('/seller');
                }}
                onUpdateStatus={s.handleFulfillmentUpdate}
              />
            </div>
          )}

          {s.activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Sales, Inventory &amp; Financial Reports</h2>
                    <p className="text-xs text-slate-500">
                      Download verifiable settlement statements or inspect monthly revenue and product trends.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      sellerService
                        .downloadFinancialStatement('pdf')
                        .catch((e) => s.showToast(e?.message || 'PDF download failed', 'error'))
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer"
                  >
                    Export PDF Statement
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      sellerService
                        .exportBulkProducts('csv')
                        .catch((e) => s.showToast(e?.message || 'Catalog CSV failed', 'error'))
                    }
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Export Catalog CSV
                  </button>
                </div>
              </div>
              <SellerVisualSummary vendorId={effectiveVendor.id} vendorName={effectiveVendor.name} />
            </div>
          )}

          {s.activeTab === 'settings' && (
            <SellerSettingsTab
              effectiveVendor={effectiveVendor}
              dashboardStats={s.dashboardStats}
              settlements={Array.isArray(s.settlements) ? s.settlements : []}
              storeOnline={s.storeOnline}
              setStoreOnline={s.setStoreOnline}
              openTime={s.openTime}
              setOpenTime={s.setOpenTime}
              closeTime={s.closeTime}
              setCloseTime={s.setCloseTime}
              storeEta={s.storeEta}
              setStoreEta={s.setStoreEta}
              storeDesc={s.storeDesc}
              setStoreDesc={s.setStoreDesc}
              storeLogoUrl={s.storeLogoUrl}
              storeCoverUrl={s.storeCoverUrl}
              uploadingStoreLogo={s.uploadingStoreLogo}
              uploadingStoreCover={s.uploadingStoreCover}
              savingStore={s.savingStore}
              language={s.language}
              formatPrice={s.formatPrice}
              onLogoUpload={s.handleStoreLogoUpload}
              onCoverUpload={s.handleStoreCoverUpload}
              onSaveStore={s.handleSaveStoreSettings}
            />
          )}
        </main>
      </div>

      <ProductGalleryModal
        product={s.galleryModalProduct}
        onClose={() => s.setGalleryModalProduct(null)}
        onProductUpdated={(updated) => {
          s.updateLocalProduct(updated);
          s.setGalleryModalProduct(null);
        }}
      />

      {variantsModalProduct && (
        <SellerVariantsModal
          product={variantsModalProduct}
          isOpen={Boolean(variantsModalProduct)}
          onClose={() => setVariantsModalProduct(null)}
          onProductUpdated={(updated) => {
            s.updateLocalProduct(updated);
            setVariantsModalProduct(updated);
          }}
          formatPrice={s.formatPrice}
          showToast={s.showToast}
        />
      )}

      {editingProduct && (
        <SellerProductEditModal
          product={editingProduct}
          categories={Array.isArray(s.categories) ? s.categories : []}
          onClose={() => setEditingProduct(null)}
          onSaved={(updated) => {
            s.updateLocalProduct(updated);
            setEditingProduct(null);
          }}
          showToast={s.showToast}
        />
      )}

      <ConfirmDialog
        open={Boolean(s.deleteTarget)}
        title={s.language === 'ne' ? 'सामान हटाउने पुष्टि गर्नुहोस्' : 'Remove Catalog Product'}
        message={
          s.deleteTarget
            ? s.language === 'ne'
              ? `के तपाईं "${s.deleteTarget.name}" लाई आफ्नो सूचीबाट हटाउन चाहनुहुन्छ?`
              : `Are you sure you want to remove "${s.deleteTarget.name}" from your store catalog?`
            : ''
        }
        confirmLabel={s.language === 'ne' ? 'हटाउनुहोस्' : 'Remove Product'}
        cancelLabel={s.language === 'ne' ? 'रद्द गर्नुहोस्' : 'Cancel'}
        destructive
        loading={s.deletingProduct}
        onConfirm={s.confirmDeleteProduct}
        onCancel={() => s.setDeleteTarget(null)}
      />
    </div>
  );
}
