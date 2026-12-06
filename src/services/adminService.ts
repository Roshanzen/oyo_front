import {
  AdminAuditLogItem,
  AdminCouponItem,
  AdminOverviewResponse,
  AdminPaymentItem,
  AdminProductItem,
  AdminRefundItem,
  AdminRiderItem,
  AdminSellerItem,
  AdminSettingItem,
  AdminSettlementItem,
  AdminTicketItem,
  AdminUserItem,
  AdminVendorBalance,
  AdminZoneItem,
  Advertisement,
  Category,
  HeroBanner,
  Order,
  Promotion,
} from '../types';
import { httpClient } from './httpClient';

export const adminService = {
  async uploadMediaFile(
    file: File,
    entityType = 'general',
    entityId?: string,
    useSellerToken = true
  ): Promise<{ id: number; url: string; filename: string; mime_type: string; size_bytes: number }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('filename', file.name);
    formData.append('mime_type', file.type);
    formData.append('entity_type', entityType);
    if (entityId !== undefined && entityId !== null) {
      formData.append('entity_id', String(entityId));
    }

    const resp = await httpClient.request<{
      success: boolean;
      asset: { id: number; url: string; filename: string; mime_type: string; size_bytes: number };
    }>(
      '/media/upload/',
      {
        method: 'POST',
        body: formData,
        timeoutMs: 60000,
      },
      useSellerToken
    );
    return resp.asset;
  },

  getAdminOverview(from?: string, to?: string): Promise<AdminOverviewResponse> {
    const qs = new URLSearchParams();
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return httpClient.request<AdminOverviewResponse>(`/admin/overview/${suffix}`);
  },

  getAdminUsers(): Promise<{ count: number; results: AdminUserItem[] }> {
    return httpClient.request('/admin/users/');
  },

  updateAdminUser(
    id: number,
    payload: { is_active?: boolean; role?: string }
  ): Promise<{ success: boolean; user: AdminUserItem }> {
    return httpClient.request(`/admin/users/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  getAdminSellers(params?: {
    search?: string;
    status?: string;
    is_active?: string;
    page?: number;
    page_size?: number;
  }): Promise<{
    count: number;
    next?: string | null;
    previous?: string | null;
    results: AdminSellerItem[];
    meta?: { page: number; page_size: number; total_count: number; total_pages: number; has_next: boolean; has_previous: boolean };
  }> {
    const qs = new URLSearchParams();
    if (params?.search?.trim()) qs.set('search', params.search.trim());
    if (params?.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params?.is_active && params.is_active !== 'ALL') qs.set('is_active', params.is_active);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.page_size) qs.set('page_size', String(params.page_size));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return httpClient.request(`/admin/sellers/${suffix}`, { bypassCache: true });
  },

  updateSellerApproval(
    vendorDbId: number | string,
    payload: { approval_status?: string; commission_rate?: number; rejection_reason?: string; is_active?: boolean }
  ): Promise<{ success: boolean; vendor: AdminSellerItem }> {
    return httpClient.request(`/admin/sellers/${vendorDbId}/approval/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getAdminProducts(): Promise<{ count: number; results: AdminProductItem[] }> {
    return httpClient.request('/admin/products/');
  },

  moderateAdminProduct(
    productDbId: number,
    payload: { approval_status?: string; is_active?: boolean }
  ): Promise<{ success: boolean; product: AdminProductItem }> {
    return httpClient.request(`/admin/products/${productDbId}/moderation/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  createAdminCategory(payload: {
    name: string;
    name_ne?: string;
    slug: string;
    icon?: string;
    accent?: string;
    description?: string;
    image_url?: string;
    parent_id?: number;
  }): Promise<{ success: boolean; category: Category }> {
    return httpClient.request('/admin/categories/', { method: 'POST', body: JSON.stringify(payload) });
  },

  updateAdminCategory(
    id: number,
    payload: Record<string, unknown>
  ): Promise<{ success: boolean; category: Category }> {
    return httpClient.request(`/admin/categories/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  deleteAdminCategory(id: number): Promise<{ success: boolean }> {
    return httpClient.request(`/admin/categories/${id}/`, { method: 'DELETE' });
  },

  getAdminPromotions(): Promise<{ count: number; results: Promotion[] }> {
    return httpClient.request('/admin/promotions/', { bypassCache: true });
  },

  createAdminPromotion(payload: Record<string, unknown>): Promise<{ success: boolean; promotion: Promotion }> {
    return httpClient.request('/admin/promotions/', { method: 'POST', body: JSON.stringify(payload) });
  },

  updateAdminPromotion(
    id: number | string,
    payload: Record<string, unknown>
  ): Promise<{ success: boolean; promotion: Promotion }> {
    return httpClient.request(`/admin/promotions/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  deleteAdminPromotion(id: number | string): Promise<{ success: boolean }> {
    return httpClient.request(`/admin/promotions/${id}/`, { method: 'DELETE' });
  },

  getAdminAdvertisements(): Promise<{ count: number; results: Advertisement[] }> {
    return httpClient.request('/admin/advertisements/', { bypassCache: true });
  },

  createAdminAdvertisement(
    payload: Record<string, unknown>
  ): Promise<{ success: boolean; advertisement: Advertisement }> {
    return httpClient.request('/admin/advertisements/', { method: 'POST', body: JSON.stringify(payload) });
  },

  updateAdminAdvertisement(
    id: number | string,
    payload: Record<string, unknown>
  ): Promise<{ success: boolean; advertisement: Advertisement }> {
    return httpClient.request(`/admin/advertisements/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  deleteAdminAdvertisement(id: number | string): Promise<{ success: boolean }> {
    return httpClient.request(`/admin/advertisements/${id}/`, { method: 'DELETE' });
  },

  getAdminPayments(): Promise<{ count: number; results: AdminPaymentItem[] }> {
    return httpClient.request('/admin/payments/');
  },

  getAdminOrders(params?: {
    search?: string;
    status?: string;
    payment_status?: string;
    page?: number;
    page_size?: number;
  }): Promise<{
    count: number;
    next?: string | null;
    previous?: string | null;
    results: Order[];
    meta?: { page: number; page_size: number; total_count: number; total_pages: number; has_next: boolean; has_previous: boolean };
  }> {
    const qs = new URLSearchParams();
    if (params?.search?.trim()) qs.set('search', params.search.trim());
    if (params?.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params?.payment_status && params.payment_status !== 'ALL') qs.set('payment_status', params.payment_status);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.page_size) qs.set('page_size', String(params.page_size));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return httpClient.request(`/admin/orders/${suffix}`, { bypassCache: true });
  },

  assignRiderToOrder(
    orderId: string,
    agentId: number | string,
    subOrderId?: string
  ): Promise<{ success: boolean; message?: string }> {
    if (subOrderId) {
      return httpClient.request('/delivery/admin/assignments/', {
        method: 'POST',
        body: JSON.stringify({ sub_order_id: subOrderId, rider_id: agentId }),
      });
    }
    return httpClient.request(`/admin/orders/${orderId}/assign-rider/`, {
      method: 'POST',
      body: JSON.stringify({ agent_id: agentId }),
    });
  },

  getAdminRefunds(): Promise<{ count: number; results: AdminRefundItem[] }> {
    return httpClient.request('/admin/refunds/');
  },

  updateAdminRefund(
    id: number,
    status: 'approved' | 'rejected' | 'processed',
    admin_note?: string
  ): Promise<{ success: boolean; refund: AdminRefundItem }> {
    return httpClient.request(`/admin/refunds/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_note }),
    });
  },

  getAdminZones(): Promise<{ count: number; results: AdminZoneItem[] }> {
    return httpClient.request('/admin/zones/');
  },

  createAdminZone(payload: Record<string, unknown>): Promise<{ success: boolean; zone: AdminZoneItem }> {
    return httpClient.request('/admin/zones/', { method: 'POST', body: JSON.stringify(payload) });
  },

  async getAdminRiders(): Promise<{ count: number; results: AdminRiderItem[] }> {
    const resp = await httpClient.request<{ count?: number; results?: Record<string, unknown>[] }>('/delivery/admin/riders/');
    const rawList = Array.isArray(resp?.results) ? resp.results : [];
    const results: AdminRiderItem[] = rawList.map((r) => ({
      id: (r.id as string | number) ?? '',
      userId: (r.user as string | number) ?? '',
      fullName: String(r.fullName || r.full_name || 'Rider'),
      phone: String(r.phone || ''),
      vehicleType: String(r.vehicleType || r.vehicle_type || ''),
      vehicleNumber: String(r.vehicleNumber || r.vehicle_number || ''),
      licenseNumber: (r.licenseNumber as string | null) ?? (r.license_number as string | null) ?? null,
      verificationStatus: String(r.verificationStatus || r.verification_status || 'pending').toLowerCase(),
      availabilityStatus: String(r.availabilityStatus || r.availability_status || 'offline').toLowerCase(),
      currentLat: (r.currentLat as string | null) ?? (r.current_lat != null ? String(r.current_lat) : null),
      currentLng: (r.currentLng as string | null) ?? (r.current_lng != null ? String(r.current_lng) : null),
      rating: String(r.rating ?? '5.0'),
      totalDeliveries: Number(r.totalDeliveries ?? r.total_deliveries ?? 0),
    }));
    return { count: Number(resp?.count ?? results.length), results };
  },

  updateAdminRider(
    id: number,
    payload: { verification_status?: string; availability_status?: string }
  ): Promise<{ success: boolean; rider: AdminRiderItem }> {
    return httpClient.request(`/admin/riders/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  getAdminCoupons(): Promise<{ count: number; results: AdminCouponItem[] }> {
    return httpClient.request('/admin/coupons/', { bypassCache: true });
  },

  createAdminCoupon(payload: Record<string, unknown>): Promise<{ success: boolean; coupon: AdminCouponItem }> {
    return httpClient.request('/admin/coupons/', { method: 'POST', body: JSON.stringify(payload) });
  },

  toggleAdminCoupon(id: number | string, is_active: boolean): Promise<{ success: boolean; coupon: AdminCouponItem }> {
    return httpClient.request(`/admin/coupons/${id}/`, { method: 'PATCH', body: JSON.stringify({ is_active }) });
  },

  getAdminSettlements(): Promise<{ vendor_balances: AdminVendorBalance[]; settlements: AdminSettlementItem[] }> {
    return httpClient.request('/admin/settlements/');
  },

  generateSettlement(vendor_id: number): Promise<{ success: boolean; settlement: AdminSettlementItem }> {
    return httpClient.request('/admin/settlements/generate/', {
      method: 'POST',
      body: JSON.stringify({ vendor_id }),
    });
  },

  paySettlement(id: number, payout_reference?: string): Promise<{ success: boolean; settlement: AdminSettlementItem }> {
    return httpClient.request(`/admin/settlements/${id}/pay/`, {
      method: 'PATCH',
      body: JSON.stringify({ payout_reference }),
    });
  },

  getAdminTickets(): Promise<{ count: number; results: AdminTicketItem[] }> {
    return httpClient.request('/admin/tickets/');
  },

  updateAdminTicket(id: number, status: string): Promise<{ success: boolean; ticket: AdminTicketItem }> {
    return httpClient.request(`/admin/tickets/${id}/`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },

  getAdminAuditLogs(): Promise<{ count: number; results: AdminAuditLogItem[] }> {
    return httpClient.request('/admin/audit-logs/');
  },

  getAdminSettings(): Promise<{ count: number; results: AdminSettingItem[] }> {
    return httpClient.request('/admin/settings/');
  },

  saveAdminSetting(
    key: string,
    value: Record<string, unknown>,
    description?: string
  ): Promise<{ success: boolean; setting: AdminSettingItem }> {
    return httpClient.request('/admin/settings/', {
      method: 'PUT',
      body: JSON.stringify({ key, value, description }),
    });
  },

  getAdminHeroBanners(): Promise<HeroBanner[]> {
    return httpClient.request<HeroBanner[]>('/admin/hero-banners/', { bypassCache: true });
  },

  createAdminHeroBanner(payload: {
    data_url: string;
    filename?: string;
    target_url?: string;
    alt_text?: string;
    display_order?: number;
    is_active?: boolean;
  }): Promise<HeroBanner> {
    return httpClient.request<HeroBanner>('/admin/hero-banners/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateAdminHeroBanner(
    id: number,
    payload: Partial<HeroBanner> & { data_url?: string; filename?: string }
  ): Promise<HeroBanner> {
    return httpClient.request<HeroBanner>(`/admin/hero-banners/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteAdminHeroBanner(id: number): Promise<{ success: boolean; message?: string }> {
    return httpClient.request<{ success: boolean; message?: string }>(`/admin/hero-banners/${id}/`, {
      method: 'DELETE',
    });
  },

  reorderAdminHeroBanner(banner_id: number, direction: 'up' | 'down'): Promise<HeroBanner[]> {
    return httpClient.request<HeroBanner[]>('/admin/hero-banners/reorder/', {
      method: 'POST',
      body: JSON.stringify({ banner_id, direction }),
    });
  },
};
