import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context';
import { adminService, categoryService, supportService } from '../services';
import { isUserAdmin } from '../utils';
import { playNewOrderAlertChime } from '../utils/soundAlert';
import {
  AdminAuditLogItem,
  AdminCouponItem,
  AdminOverviewResponse,
  AdminPaymentItem,
  AdminProductItem,
  AdminRefundItem,
  AdminRiderItem,
  AdminSellerItem,
  AdminSettlementItem,
  AdminTicketItem,
  AdminUserItem,
  AdminVendorBalance,
  AdminZoneItem,
  Advertisement,
  Category,
  Order,
  Promotion,
} from '../types';

export type AdminTab =
  | 'overview'
  | 'applications'
  | 'hero-banners'
  | 'sellers'
  | 'orders'
  | 'products'
  | 'customers'
  | 'cms'
  | 'ads'
  | 'commissions'
  | 'payments'
  | 'accounting'
  | 'refunds'
  | 'fleet'
  | 'settlements'
  | 'settings'
  | 'tickets'
  | 'audit';

export const ADMIN_TAB_IDS: readonly AdminTab[] = [
  'overview',
  'applications',
  'hero-banners',
  'sellers',
  'orders',
  'products',
  'customers',
  'cms',
  'ads',
  'commissions',
  'payments',
  'accounting',
  'refunds',
  'fleet',
  'settlements',
  'settings',
  'tickets',
  'audit',
];

export function resolveAdminTab(value: string | null | undefined): AdminTab {
  if (value && (ADMIN_TAB_IDS as readonly string[]).includes(value)) {
    return value as AdminTab;
  }
  return 'overview';
}

function readAdminTabFromLocation(): AdminTab {
  if (typeof window === 'undefined') return 'overview';
  const params = new URLSearchParams(window.location.search);
  return resolveAdminTab(params.get('tab'));
}

export function useAdminPortal() {
  const { adminUser, loginAdmin, logoutAdmin, refreshVendors, showToast, formatPrice, language } = useApp();

  const [activeTab, setActiveTabState] = useState<AdminTab>(readAdminTabFromLocation);

  const setActiveTab = useCallback((nextTab: AdminTab) => {
    const resolved = resolveAdminTab(nextTab);
    setActiveTabState(resolved);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (resolved === 'overview') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', resolved);
      }
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setActiveTabState(readAdminTabFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [identifier, setIdentifier] = useState('admin@oyopasal.np');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [sellers, setSellers] = useState<AdminSellerItem[]>([]);
  const [sellerSearch, setSellerSearchState] = useState('');
  const [sellerStatusFilter, setSellerStatusFilterState] = useState('ALL');
  const [sellerActiveFilter, setSellerActiveFilterState] = useState('ALL');
  const [sellersPage, setSellersPage] = useState(1);
  const [sellersCount, setSellersCount] = useState(0);
  const [sellersTotalPages, setSellersTotalPages] = useState(1);

  const [orders, setOrders] = useState<Order[]>([]);
  const [orderSearch, setOrderSearchState] = useState('');
  const [orderStatusFilter, setOrderStatusFilterState] = useState('ALL');
  const [orderPaymentStatusFilter, setOrderPaymentStatusFilterState] = useState('ALL');
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersCount, setOrdersCount] = useState(0);
  const [ordersTotalPages, setOrdersTotalPages] = useState(1);

  const setSellerSearch = useCallback((v: string) => {
    setSellerSearchState(v);
    setSellersPage(1);
  }, []);
  const setSellerStatusFilter = useCallback((v: string) => {
    setSellerStatusFilterState(v);
    setSellersPage(1);
  }, []);
  const setSellerActiveFilter = useCallback((v: string) => {
    setSellerActiveFilterState(v);
    setSellersPage(1);
  }, []);

  const setOrderSearch = useCallback((v: string) => {
    setOrderSearchState(v);
    setOrdersPage(1);
  }, []);
  const setOrderStatusFilter = useCallback((v: string) => {
    setOrderStatusFilterState(v);
    setOrdersPage(1);
  }, []);
  const setOrderPaymentStatusFilter = useCallback((v: string) => {
    setOrderPaymentStatusFilterState(v);
    setOrdersPage(1);
  }, []);
  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [paymentsList, setPaymentsList] = useState<AdminPaymentItem[]>([]);
  const [refunds, setRefunds] = useState<AdminRefundItem[]>([]);
  const [zones, setZones] = useState<AdminZoneItem[]>([]);
  const [riders, setRiders] = useState<AdminRiderItem[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponItem[]>([]);
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [settlementData, setSettlementData] = useState<{
    vendor_balances: AdminVendorBalance[];
    settlements: AdminSettlementItem[];
  }>({ vendor_balances: [], settlements: [] });
  const [tickets, setTickets] = useState<AdminTicketItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [selectedRiderByOrder, setSelectedRiderByOrder] = useState<Record<string, number | string>>({});

  // CMS: Categories
  const [catName, setCatName] = useState('');
  const [catNameNe, setCatNameNe] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [uploadingCatImg, setUploadingCatImg] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | number | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatImg, setEditCatImg] = useState('');

  // CMS: Promotions
  const [promoTitle, setPromoTitle] = useState('');
  const [promoSub, setPromoSub] = useState('');
  const [promoImageUrl, setPromoImageUrl] = useState('');
  const [promoDestUrl, setPromoDestUrl] = useState('');
  const [promoStartsAt, setPromoStartsAt] = useState('');
  const [promoEndsAt, setPromoEndsAt] = useState('');
  const [uploadingPromoImg, setUploadingPromoImg] = useState(false);

  // CMS: Coupons & Zones
  const [couponCode, setCouponCode] = useState('');
  const [couponDesc, setCouponDesc] = useState('');
  const [couponVal, setCouponVal] = useState(15);
  const [zoneName, setZoneName] = useState('');
  const [zoneSlug, setZoneSlug] = useState('');
  const [ticketReplyDraft, setTicketReplyDraft] = useState<Record<number, string>>({});

  // Advertisements CRUD state
  const [adTitle, setAdTitle] = useState('');
  const [adSubtitle, setAdSubtitle] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adDestUrl, setAdDestUrl] = useState('/search');
  const [adPlacement, setAdPlacement] = useState('homepage_between_arrivals_deals');
  const [adPriority, setAdPriority] = useState(1);
  const [uploadingAdImg, setUploadingAdImg] = useState(false);

  // Platform Settings state
  const [deliveryFeesCfg, setDeliveryFeesCfg] = useState({
    baseDeliveryFee: 40,
    freeDeliveryThreshold: 500,
    handlingFee: 10,
    defaultEtaMins: 12,
  });
  const [commissionCfg, setCommissionCfg] = useState({
    defaultCommissionRate: 10,
    newSellerZeroCommissionDays: 30,
  });
  const [supportCfg, setSupportCfg] = useState({
    brandName: 'OyoPasal',
    tagline: '10–15 MIN DELIVERY',
    email: 'care@oyopasal.np',
    phone: '+977-01-4991234',
    address: 'New Baneshwor, Kathmandu',
    hours: '6:00 AM – 11:00 PM Daily',
  });
  const [savingSettingKey, setSavingSettingKey] = useState<string | null>(null);

  const isAdmin = isUserAdmin(adminUser);
  const prevAdminOrderCountRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    const poll = setInterval(() => {
      adminService
        .getAdminOverview()
        .then((res) => {
          const cnt = res?.kpis?.total_orders ?? 0;
          if (prevAdminOrderCountRef.current !== null && cnt > prevAdminOrderCountRef.current) {
            playNewOrderAlertChime();
            showToast('New customer order alert received!', 'info');
          }
          prevAdminOrderCountRef.current = cnt;
        })
        .catch(() => {});
    }, 25000);
    return () => clearInterval(poll);
  }, [isAdmin, showToast]);

  const loadTabData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setLoadError(null);
    try {
      if (activeTab === 'overview') {
        const res = await adminService.getAdminOverview(dateFrom || undefined, dateTo || undefined);
        setOverview(res);
      } else if (activeTab === 'sellers') {
        const res = await adminService.getAdminSellers({
          search: sellerSearch || undefined,
          status: sellerStatusFilter,
          is_active: sellerActiveFilter,
          page: sellersPage,
        });
        setSellers(res.results || []);
        setSellersCount(Number(res.count ?? (res.results?.length || 0)));
        setSellersTotalPages(Math.max(1, Number(res.meta?.total_pages ?? Math.ceil((res.count || 1) / 20))));
      } else if (activeTab === 'orders') {
        const [ordRes, riderRes] = await Promise.all([
          adminService.getAdminOrders({
            search: orderSearch || undefined,
            status: orderStatusFilter,
            payment_status: orderPaymentStatusFilter,
            page: ordersPage,
          }),
          adminService.getAdminRiders().catch(() => ({ count: 0, results: [] as AdminRiderItem[] })),
        ]);
        setOrders(ordRes.results || []);
        setOrdersCount(Number(ordRes.count ?? (ordRes.results?.length || 0)));
        setOrdersTotalPages(Math.max(1, Number(ordRes.meta?.total_pages ?? Math.ceil((ordRes.count || 1) / 20))));
        setRiders(riderRes.results || []);
      } else if (activeTab === 'products') {
        const [prodRes, catRes, selRes] = await Promise.all([
          adminService.getAdminProducts(),
          categoryService.getCategories({ bypassCache: true }).catch(() => ({ results: [] })),
          adminService.getAdminSellers({ page_size: 100 }).catch(() => ({ results: [] })),
        ]);
        setProducts(prodRes.results || []);
        setCategories(catRes.results || []);
        if (selRes.results?.length) setSellers(selRes.results);
      } else if (activeTab === 'cms') {
        const [catRes, promoRes, couponRes] = await Promise.all([
          categoryService.getCategories(),
          adminService.getAdminPromotions(),
          adminService.getAdminCoupons(),
        ]);
        setCategories(catRes.results || []);
        setPromotions(promoRes.results || []);
        setCoupons(couponRes.results || []);
      } else if (activeTab === 'ads') {
        const res = await adminService.getAdminAdvertisements();
        setAds(res.results || []);
      } else if (activeTab === 'payments') {
        const res = await adminService.getAdminPayments();
        setPaymentsList(res.results || []);
      } else if (activeTab === 'refunds') {
        const res = await adminService.getAdminRefunds();
        setRefunds(res.results || []);
      } else if (activeTab === 'fleet') {
        const [zRes, rRes, uRes] = await Promise.all([
          adminService.getAdminZones(),
          adminService.getAdminRiders(),
          adminService.getAdminUsers(),
        ]);
        setZones(zRes.results || []);
        setRiders(rRes.results || []);
        setUsersList(uRes.results || []);
      } else if (activeTab === 'settlements') {
        const res = await adminService.getAdminSettlements();
        setSettlementData(res);
      } else if (activeTab === 'settings') {
        const res = await adminService.getAdminSettings();
        const rows = res.results || [];
        for (const row of rows) {
          if (row.key === 'delivery_fees' && row.value) {
            setDeliveryFeesCfg((prev) => ({ ...prev, ...(row.value as typeof prev) }));
          } else if (row.key === 'commission_policy' && row.value) {
            setCommissionCfg((prev) => ({ ...prev, ...(row.value as typeof prev) }));
          } else if (row.key === 'store_support' && row.value) {
            setSupportCfg((prev) => ({ ...prev, ...(row.value as typeof prev) }));
          }
        }
      } else if (activeTab === 'tickets') {
        const res = await adminService.getAdminTickets();
        setTickets(res.results || []);
      } else if (activeTab === 'audit') {
        const res = await adminService.getAdminAuditLogs();
        setAuditLogs(res.results || []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load admin telemetry';
      setLoadError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [
    isAdmin,
    activeTab,
    dateFrom,
    dateTo,
    sellerSearch,
    sellerStatusFilter,
    sellerActiveFilter,
    sellersPage,
    orderSearch,
    orderStatusFilter,
    orderPaymentStatusFilter,
    ordersPage,
    showToast,
  ]);

  useEffect(() => {
    loadTabData();

    const handleCategoriesUpdated = () => {
      categoryService.getCategories({ bypassCache: true }).then((res) => {
        setCategories(res.results || []);
      }).catch(() => {});
    };
    window.addEventListener('categories:updated', handleCategoriesUpdated);
    return () => window.removeEventListener('categories:updated', handleCategoriesUpdated);
  }, [loadTabData]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      await loginAdmin({ phone_or_email: identifier.trim(), password });
    } catch {
      // toast handled in context
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUploadAsset = async (
    file: File,
    entityType: string,
    setBusy: (b: boolean) => void,
    onDone: (url: string) => void
  ) => {
    setBusy(true);
    try {
      const asset = await adminService.uploadMediaFile(file, entityType, undefined, false);
      onDone(asset.url);
      showToast('Image uploaded successfully', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleExportSettlementsCsv = () => {
    const rows = [
      ['Settlement ID', 'Vendor', 'Gross Sales', 'Commission', 'Net Payout', 'Status', 'Reference'],
      ...settlementData.settlements.map((s) => [
        s.id,
        s.vendor_name,
        s.grossSales,
        s.commissionTotal,
        s.netPayout,
        s.status,
        s.payoutReference ?? '',
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oyopasal-settlements-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleApproveSeller = async (vendorDbId: number | string, vendorName: string, approvalStatus: 'approved' | 'suspended') => {
    try {
      await adminService.updateSellerApproval(vendorDbId, { approval_status: approvalStatus });
      showToast(`${approvalStatus === 'approved' ? 'Approved' : 'Suspended'} ${vendorName}`, approvalStatus === 'approved' ? 'success' : 'info');
      await Promise.all([loadTabData(), refreshVendors()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update seller status', 'error');
    }
  };

  const handleToggleCommissionRate = async (vendorDbId: number | string, currentRate: number) => {
    const nextRate = currentRate === 12 ? 10 : 12;
    try {
      await adminService.updateSellerApproval(vendorDbId, { commission_rate: nextRate });
      showToast(`Updated commission rate to ${nextRate}%`, 'success');
      loadTabData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update commission rate', 'error');
    }
  };

  const handleAssignRider = async (orderId: string, orderNumber: string) => {
    const agId = selectedRiderByOrder[orderId] || riders[0]?.id;
    if (!agId) {
      showToast('No delivery riders available for assignment', 'error');
      return;
    }
    const targetOrder = orders.find((o) => o.id === orderId);
    const subOrderId =
      targetOrder?.vendors?.[0]?.sub_order_id ||
      (targetOrder?.items_by_vendor?.[0]?.fulfillment_id ? String(targetOrder.items_by_vendor[0].fulfillment_id) : undefined);
    try {
      await adminService.assignRiderToOrder(orderId, agId, subOrderId);
      showToast(`Dispatched rider to ${orderNumber}`, 'success');
      loadTabData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to assign rider', 'error');
    }
  };

  const handleToggleProductActive = async (productId: string | number, isActive: boolean) => {
    await adminService.moderateAdminProduct(productId, { is_active: !isActive });
    showToast('Product visibility updated', 'info');
    loadTabData();
  };

  const handleModerateProduct = async (productId: string | number, approvalStatus: 'approved' | 'rejected') => {
    await adminService.moderateAdminProduct(productId, { approval_status: approvalStatus });
    showToast(`Product ${approvalStatus}`, approvalStatus === 'approved' ? 'success' : 'info');
    loadTabData();
  };

  const handleDeleteProduct = async (productId: string | number, name: string) => {
    await adminService.deleteAdminProduct(productId);
    showToast(`Removed "${name}" from catalog`, 'info');
    loadTabData();
  };

  const handleSaveSetting = async (key: string, value: Record<string, unknown>, description: string, label: string) => {
    setSavingSettingKey(key);
    try {
      await adminService.saveAdminSetting(key, value, description);
      await refreshVendors();
      showToast(label, 'success');
    } finally {
      setSavingSettingKey(null);
    }
  };

  const handleReplyTicket = async (ticketId: number) => {
    const txt = (ticketReplyDraft[ticketId] || '').trim();
    if (!txt) return;
    await supportService.replySupportTicket(ticketId, txt);
    setTicketReplyDraft((prev) => ({ ...prev, [ticketId]: '' }));
    loadTabData();
  };

  return {
    user: adminUser,
    adminUser,
    isAdmin,
    logoutCustomer: logoutAdmin,
    logoutAdmin,
    showToast,
    formatPrice,
    language,
    activeTab,
    setActiveTab,
    identifier,
    setIdentifier,
    password,
    setPassword,
    authLoading,
    loading,
    loadError,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    overview,
    sellers,
    sellerSearch,
    setSellerSearch,
    sellerStatusFilter,
    setSellerStatusFilter,
    sellerActiveFilter,
    setSellerActiveFilter,
    sellersPage,
    setSellersPage,
    sellersCount,
    sellersTotalPages,
    orders,
    orderSearch,
    setOrderSearch,
    orderStatusFilter,
    setOrderStatusFilter,
    orderPaymentStatusFilter,
    setOrderPaymentStatusFilter,
    ordersPage,
    setOrdersPage,
    ordersCount,
    ordersTotalPages,
    products,
    categories,
    promotions,
    ads,
    paymentsList,
    refunds,
    zones,
    riders,
    coupons,
    usersList,
    settlementData,
    tickets,
    auditLogs,
    selectedRiderByOrder,
    setSelectedRiderByOrder,
    catName,
    setCatName,
    catNameNe,
    setCatNameNe,
    catSlug,
    setCatSlug,
    catDesc,
    setCatDesc,
    catImageUrl,
    setCatImageUrl,
    uploadingCatImg,
    setUploadingCatImg,
    editingCatId,
    setEditingCatId,
    editCatName,
    setEditCatName,
    editCatImg,
    setEditCatImg,
    promoTitle,
    setPromoTitle,
    promoSub,
    setPromoSub,
    promoImageUrl,
    setPromoImageUrl,
    promoDestUrl,
    setPromoDestUrl,
    promoStartsAt,
    setPromoStartsAt,
    promoEndsAt,
    setPromoEndsAt,
    uploadingPromoImg,
    setUploadingPromoImg,
    couponCode,
    setCouponCode,
    couponDesc,
    setCouponDesc,
    couponVal,
    setCouponVal,
    zoneName,
    setZoneName,
    zoneSlug,
    setZoneSlug,
    ticketReplyDraft,
    setTicketReplyDraft,
    adTitle,
    setAdTitle,
    adSubtitle,
    setAdSubtitle,
    adImageUrl,
    setAdImageUrl,
    adDestUrl,
    setAdDestUrl,
    adPlacement,
    setAdPlacement,
    adPriority,
    setAdPriority,
    uploadingAdImg,
    setUploadingAdImg,
    deliveryFeesCfg,
    setDeliveryFeesCfg,
    commissionCfg,
    setCommissionCfg,
    supportCfg,
    setSupportCfg,
    savingSettingKey,
    loadTabData,
    handleAdminLogin,
    handleUploadAsset,
    handleExportSettlementsCsv,
    handleApproveSeller,
    handleToggleCommissionRate,
    handleAssignRider,
    handleToggleProductActive,
    handleModerateProduct,
    handleDeleteProduct,
    handleSaveSetting,
    handleReplyTicket,
  };
}
