import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  Bike,
  BookOpen,
  CreditCard,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  LifeBuoy,
  Megaphone,
  Menu,
  Package,
  Percent,
  RefreshCw,
  Settings,
  Shield,
  ShoppingBag,
  Store,
  Tag,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { AdminTab, useAdminPortal } from '../../hooks/useAdminPortal';
import AdminAuthView from '../../components/admin/AdminAuthView';
import AdminSidebarNav, { AdminNavItem } from '../../components/admin/AdminSidebarNav';
import AdminOverviewTab from '../../components/admin/AdminOverviewTab';
import AdminSellerApplicationsTab from '../../components/admin/AdminSellerApplicationsTab';
import AdminSellersTab from '../../components/admin/AdminSellersTab';
import AdminOrdersDispatchTab from '../../components/admin/AdminOrdersDispatchTab';
import AdminProductsTab from '../../components/admin/AdminProductsTab';
import AdminCustomersTab from '../../components/admin/AdminCustomersTab';
import AdminCommissionsTab from '../../components/admin/AdminCommissionsTab';
import AdminAccountingReportsTab from '../../components/admin/AdminAccountingReportsTab';
import AdminHeroBannersTab from '../../components/admin/AdminHeroBannersTab';
import AdminCmsTab from '../../components/admin/AdminCmsTab';
import AdminAdsTab from '../../components/admin/AdminAdsTab';
import ManageCategoriesModal from '../../components/modals/ManageCategoriesModal';
import {
  AdminPaymentsTab,
  AdminRefundsTab,
  AdminSettlementsTab,
} from '../../components/admin/AdminFinanceTabs';
import {
  AdminAuditTab,
  AdminFleetTab,
  AdminSettingsTab,
  AdminTicketsTab,
} from '../../components/admin/AdminGovernanceTabs';

export const ADMIN_TABS: AdminNavItem[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'applications', label: 'Seller Applications', icon: UserCheck },
  { id: 'hero-banners', label: 'Hero Banners', icon: ImageIcon },
  { id: 'sellers', label: 'Sellers & KYC', icon: Store },
  { id: 'orders', label: 'Orders & Dispatch', icon: ShoppingBag },
  { id: 'products', label: 'Products Moderation', icon: Package },
  { id: 'customers', label: 'Customer CRM', icon: Users },
  { id: 'cms', label: 'Banners, Categories & Coupons', icon: Tag },
  { id: 'ads', label: 'Advertisements', icon: Megaphone },
  { id: 'commissions', label: 'Commission Rules', icon: Percent },
  { id: 'payments', label: 'Payments Ledger', icon: CreditCard },
  { id: 'accounting', label: 'Accounting & P&L', icon: BookOpen },
  { id: 'refunds', label: 'Refunds', icon: AlertCircle },
  { id: 'fleet', label: 'Zones, Riders & Users', icon: Bike },
  { id: 'settlements', label: 'Settlements & Payouts', icon: Wallet },
  { id: 'settings', label: 'Platform Settings', icon: Settings },
  { id: 'tickets', label: 'Support Tickets', icon: LifeBuoy },
  { id: 'audit', label: 'Audit Logs', icon: FileText },
];

export default function AdminPortalPage() {
  const admin = useAdminPortal();
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileDrawerOpen]);

  if (!admin.isAdmin) {
    return (
      <AdminAuthView
        user={admin.user}
        language={admin.language}
        identifier={admin.identifier}
        password={admin.password}
        authLoading={admin.authLoading}
        onChangeIdentifier={admin.setIdentifier}
        onChangePassword={admin.setPassword}
        onSubmit={admin.handleAdminLogin}
        onLogout={admin.logoutCustomer}
      />
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full font-sans antialiased tracking-tight bg-[#F8FAFC] text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Admin Console navigation"
        className="hidden lg:flex w-64 shrink-0 sticky top-0 h-screen border-r border-slate-200/80 bg-white flex-col"
      >
        <AdminSidebarNav
          items={ADMIN_TABS}
          activeTab={admin.activeTab}
          onSelectTab={admin.setActiveTab}
          onLogout={admin.logoutCustomer}
        />
      </aside>

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div
          id="admin-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Console menu"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-slate-200/80 shadow-2xl flex flex-col">
            <AdminSidebarNav
              items={ADMIN_TABS}
              activeTab={admin.activeTab}
              onSelectTab={admin.setActiveTab}
              onLogout={admin.logoutCustomer}
              onCloseMobile={() => setMobileDrawerOpen(false)}
              isDrawer
            />
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 pt-5 space-y-5 overflow-x-hidden pb-20">
        {/* Top Console Header Card */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open console menu"
              aria-expanded={mobileDrawerOpen}
              aria-controls="admin-mobile-drawer"
              className="lg:hidden px-3 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
            >
              <Menu className="w-4 h-4" />
              <span>Console Menu</span>
            </button>
            <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                OyoPasal Operations &amp; Admin Console
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  Signed in as Platform Administrator ({admin.user?.email || 'admin@oyopasal.np'})
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                  Live PostgreSQL Governance
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/admin/fleet"
              className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors"
            >
              <Bike className="w-3.5 h-3.5" />
              <span>Fleet &amp; Delivery Console</span>
            </Link>
            <button
              type="button"
              onClick={() => setManageCategoriesOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:border-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Manage Categories</span>
            </button>
            <button
              type="button"
              onClick={admin.loadTabData}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:border-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${admin.loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Inline Notice & Retry Card */}
        {admin.loadError && (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 text-center shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Some admin telemetry is temporarily unavailable</p>
                <p className="text-xs text-slate-500 mt-0.5">{admin.loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={admin.loadTabData}
              className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors shadow-2xs"
            >
              Retry
            </button>
          </div>
        )}

      {admin.activeTab === 'overview' && (
        <AdminOverviewTab
          overview={admin.overview}
          loading={admin.loading}
          dateFrom={admin.dateFrom}
          dateTo={admin.dateTo}
          onChangeDateFrom={admin.setDateFrom}
          onChangeDateTo={admin.setDateTo}
          onClearDates={() => {
            admin.setDateFrom('');
            admin.setDateTo('');
          }}
          formatPrice={admin.formatPrice}
        />
      )}

      {admin.activeTab === 'applications' && (
        <AdminSellerApplicationsTab />
      )}

      {admin.activeTab === 'sellers' && (
        <AdminSellersTab
          sellers={admin.sellers}
          loading={admin.loading}
          search={admin.sellerSearch}
          statusFilter={admin.sellerStatusFilter}
          activeFilter={admin.sellerActiveFilter}
          page={admin.sellersPage}
          totalPages={admin.sellersTotalPages}
          totalCount={admin.sellersCount}
          onChangeSearch={admin.setSellerSearch}
          onChangeStatusFilter={admin.setSellerStatusFilter}
          onChangeActiveFilter={admin.setSellerActiveFilter}
          onPageChange={admin.setSellersPage}
          onApprove={admin.handleApproveSeller}
          onToggleCommission={admin.handleToggleCommissionRate}
          formatPrice={admin.formatPrice}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'orders' && (
        <AdminOrdersDispatchTab
          orders={admin.orders}
          riders={admin.riders}
          loading={admin.loading}
          search={admin.orderSearch}
          statusFilter={admin.orderStatusFilter}
          paymentStatusFilter={admin.orderPaymentStatusFilter}
          page={admin.ordersPage}
          totalPages={admin.ordersTotalPages}
          totalCount={admin.ordersCount}
          onChangeSearch={admin.setOrderSearch}
          onChangeStatusFilter={admin.setOrderStatusFilter}
          onChangePaymentStatusFilter={admin.setOrderPaymentStatusFilter}
          onPageChange={admin.setOrdersPage}
          selectedRiderByOrder={admin.selectedRiderByOrder}
          onSelectRider={(orderId, riderId) =>
            admin.setSelectedRiderByOrder((prev) => ({ ...prev, [orderId]: riderId }))
          }
          onAssignRider={admin.handleAssignRider}
          formatPrice={admin.formatPrice}
          showToast={admin.showToast}
          onRefresh={admin.loadTabData}
        />
      )}

      {admin.activeTab === 'hero-banners' && (
        <AdminHeroBannersTab showToast={admin.showToast} />
      )}

      {admin.activeTab === 'products' && (
        <AdminProductsTab
          products={admin.products}
          categories={admin.categories}
          sellers={admin.sellers}
          loading={admin.loading}
          formatPrice={admin.formatPrice}
          onToggleActive={admin.handleToggleProductActive}
          onModerateStatus={admin.handleModerateProduct}
          onDeleteProduct={admin.handleDeleteProduct}
          onRefresh={admin.loadTabData}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'customers' && (
        <AdminCustomersTab formatPrice={admin.formatPrice} showToast={admin.showToast} />
      )}

      {admin.activeTab === 'commissions' && (
        <AdminCommissionsTab showToast={admin.showToast} />
      )}

      {admin.activeTab === 'accounting' && (
        <AdminAccountingReportsTab formatPrice={admin.formatPrice} showToast={admin.showToast} />
      )}

      {admin.activeTab === 'cms' && (
        <AdminCmsTab
          categories={admin.categories}
          promotions={admin.promotions}
          coupons={admin.coupons}
          catName={admin.catName}
          catNameNe={admin.catNameNe}
          catSlug={admin.catSlug}
          catDesc={admin.catDesc}
          catImageUrl={admin.catImageUrl}
          uploadingCatImg={admin.uploadingCatImg}
          editingCatId={admin.editingCatId}
          editCatName={admin.editCatName}
          editCatImg={admin.editCatImg}
          setCatName={admin.setCatName}
          setCatNameNe={admin.setCatNameNe}
          setCatSlug={admin.setCatSlug}
          setCatDesc={admin.setCatDesc}
          setCatImageUrl={admin.setCatImageUrl}
          setUploadingCatImg={admin.setUploadingCatImg}
          setEditingCatId={admin.setEditingCatId}
          setEditCatName={admin.setEditCatName}
          setEditCatImg={admin.setEditCatImg}
          promoTitle={admin.promoTitle}
          promoSub={admin.promoSub}
          promoImageUrl={admin.promoImageUrl}
          promoDestUrl={admin.promoDestUrl}
          promoStartsAt={admin.promoStartsAt}
          promoEndsAt={admin.promoEndsAt}
          uploadingPromoImg={admin.uploadingPromoImg}
          setPromoTitle={admin.setPromoTitle}
          setPromoSub={admin.setPromoSub}
          setPromoImageUrl={admin.setPromoImageUrl}
          setPromoDestUrl={admin.setPromoDestUrl}
          setPromoStartsAt={admin.setPromoStartsAt}
          setPromoEndsAt={admin.setPromoEndsAt}
          setUploadingPromoImg={admin.setUploadingPromoImg}
          couponCode={admin.couponCode}
          couponDesc={admin.couponDesc}
          couponVal={admin.couponVal}
          setCouponCode={admin.setCouponCode}
          setCouponDesc={admin.setCouponDesc}
          setCouponVal={admin.setCouponVal}
          onUploadAsset={admin.handleUploadAsset}
          onRefresh={admin.loadTabData}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'ads' && (
        <AdminAdsTab
          ads={admin.ads}
          loading={admin.loading}
          adTitle={admin.adTitle}
          adSubtitle={admin.adSubtitle}
          adImageUrl={admin.adImageUrl}
          adDestUrl={admin.adDestUrl}
          adPlacement={admin.adPlacement}
          adPriority={admin.adPriority}
          uploadingAdImg={admin.uploadingAdImg}
          setAdTitle={admin.setAdTitle}
          setAdSubtitle={admin.setAdSubtitle}
          setAdImageUrl={admin.setAdImageUrl}
          setAdDestUrl={admin.setAdDestUrl}
          setAdPlacement={admin.setAdPlacement}
          setAdPriority={admin.setAdPriority}
          setUploadingAdImg={admin.setUploadingAdImg}
          onUploadAsset={admin.handleUploadAsset}
          onRefresh={admin.loadTabData}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'payments' && (
        <AdminPaymentsTab
          paymentsList={admin.paymentsList}
          loading={admin.loading}
          formatPrice={admin.formatPrice}
        />
      )}

      {admin.activeTab === 'refunds' && (
        <AdminRefundsTab
          refunds={admin.refunds}
          formatPrice={admin.formatPrice}
          onRefresh={admin.loadTabData}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'fleet' && (
        <AdminFleetTab
          zones={admin.zones}
          riders={admin.riders}
          usersList={admin.usersList}
          zoneName={admin.zoneName}
          zoneSlug={admin.zoneSlug}
          setZoneName={admin.setZoneName}
          setZoneSlug={admin.setZoneSlug}
          onRefresh={admin.loadTabData}
          formatPrice={admin.formatPrice}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'settlements' && (
        <AdminSettlementsTab
          vendorBalances={admin.settlementData.vendor_balances}
          settlements={admin.settlementData.settlements}
          formatPrice={admin.formatPrice}
          onExportCsv={admin.handleExportSettlementsCsv}
          onRefresh={admin.loadTabData}
          showToast={admin.showToast}
        />
      )}

      {admin.activeTab === 'settings' && (
        <AdminSettingsTab
          deliveryFeesCfg={admin.deliveryFeesCfg}
          commissionCfg={admin.commissionCfg}
          supportCfg={admin.supportCfg}
          savingSettingKey={admin.savingSettingKey}
          setDeliveryFeesCfg={admin.setDeliveryFeesCfg}
          setCommissionCfg={admin.setCommissionCfg}
          setSupportCfg={admin.setSupportCfg}
          onSaveSetting={admin.handleSaveSetting}
        />
      )}

      {admin.activeTab === 'tickets' && (
        <AdminTicketsTab
          tickets={admin.tickets}
          ticketReplyDraft={admin.ticketReplyDraft}
          onChangeReplyDraft={(ticketId, val) =>
            admin.setTicketReplyDraft((prev) => ({ ...prev, [ticketId]: val }))
          }
          onReply={admin.handleReplyTicket}
          onRefresh={admin.loadTabData}
        />
      )}

      {admin.activeTab === 'audit' && <AdminAuditTab auditLogs={admin.auditLogs} />}

        <ManageCategoriesModal
          isOpen={manageCategoriesOpen}
          onClose={() => setManageCategoriesOpen(false)}
          showToast={admin.showToast}
          onCategoryCreated={() => {
            admin.loadTabData();
          }}
        />
      </div>
    </div>
  );
}
