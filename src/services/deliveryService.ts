import { ENVIRONMENT } from '../config';
import {
  CODSettlementRecord,
  DeliverySettingsData,
  FleetAssignment,
  FleetDashboardData,
  FleetLiveLocationItem,
  FleetRider,
  RiderApplicationItem,
  RiderEarningRecord,
} from '../types';
import { normalizePaginatedResponse, toSafeArray } from '../utils/safeArray';
import { httpClient } from './httpClient';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
  meta?: {
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

export const deliveryService = {
  // Public Onboarding
  submitRiderApplication(formData: FormData): Promise<{
    success: boolean;
    message: string;
    application_number: string;
    status: string;
    data: RiderApplicationItem;
  }> {
    return httpClient.request('/delivery/applications/apply/', {
      method: 'POST',
      body: formData,
      skipAuth: true,
    });
  },

  trackRiderApplication(application_number: string, email: string): Promise<{
    success: boolean;
    data: Partial<RiderApplicationItem>;
  }> {
    return httpClient.request('/delivery/applications/track/', {
      method: 'POST',
      body: JSON.stringify({ application_number, email }),
      skipAuth: true,
    });
  },

  verifyActivationToken(token: string): Promise<{
    success: boolean;
    data: { application_number: string; full_name: string; email: string; vehicle_type: string; vehicle_number: string };
  }> {
    return httpClient.request(`/delivery/activation/verify/?token=${encodeURIComponent(token)}`, {
      skipAuth: true,
    });
  },

  activateRiderAccount(payload: { token: string; password: string; confirm_password: string }): Promise<{
    success: boolean;
    message: string;
    rider_code: string;
    email: string;
  }> {
    return httpClient.request('/delivery/activation/activate/', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },

  // Protected document/proof authorized blob fetcher
  async fetchProtectedBlobUrl(
    protectedPath: string,
    authScope: 'auto' | 'admin' | 'customer' = 'auto'
  ): Promise<string> {
    const isAdminContext =
      authScope === 'admin' ||
      (authScope === 'auto' &&
        (protectedPath.includes('/admin/') ||
          (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin'))));
    const token = isAdminContext
      ? httpClient.getAdminToken() || httpClient.getToken()
      : httpClient.getToken() || httpClient.getAdminToken();
    const cleanPath = protectedPath.startsWith('/api/v1')
      ? protectedPath.replace(/^\/api\/v1/, '')
      : protectedPath;
    const url = `${ENVIRONMENT.API_BASE_URL}${cleanPath}`;
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      throw new Error(`Unable to fetch protected document (${res.status})`);
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  // Admin Fleet Console APIs
  async getAdminDashboard(): Promise<{ success: boolean; data: FleetDashboardData }> {
    const res = await httpClient.request<{ success: boolean; data: FleetDashboardData }>('/delivery/admin/dashboard/', {
      bypassCache: true,
    });
    if (res?.data) {
      res.data.alerts = toSafeArray(res.data.alerts);
      res.data.recent_activity = toSafeArray(res.data.recent_activity);
    }
    return res;
  },

  getAdminSettings(): Promise<{ success: boolean; settings: DeliverySettingsData }> {
    return httpClient.request('/delivery/admin/settings/', { bypassCache: true });
  },

  updateAdminSettings(payload: Partial<DeliverySettingsData>): Promise<{ success: boolean; settings: DeliverySettingsData }> {
    return httpClient.request('/delivery/admin/settings/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async getAdminApplications(params?: { status?: string; search?: string; page?: number }): Promise<PaginatedResponse<RiderApplicationItem>> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<unknown>(`/delivery/admin/applications/${suffix}`, { bypassCache: true });
    return normalizePaginatedResponse<RiderApplicationItem>(res) as PaginatedResponse<RiderApplicationItem>;
  },

  getAdminApplicationDetail(id: string): Promise<RiderApplicationItem> {
    return httpClient.request(`/delivery/admin/applications/${id}/`, { bypassCache: true });
  },

  approveApplication(id: string, notes = ''): Promise<{ success: boolean; message: string; activation_url?: string }> {
    return httpClient.request(`/delivery/admin/applications/${id}/approve/`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  },

  rejectApplication(id: string, reason: string): Promise<{ success: boolean; message: string }> {
    return httpClient.request(`/delivery/admin/applications/${id}/reject/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  verifyRiderDocument(docId: string, verification_status: 'VERIFIED' | 'REJECTED' | 'PENDING', rejection_note = '') {
    return httpClient.request(`/delivery/admin/documents/${docId}/verify/`, {
      method: 'POST',
      body: JSON.stringify({ verification_status, rejection_note }),
    });
  },

  async getAdminRiders(params?: { status?: string; search?: string; page?: number }): Promise<PaginatedResponse<FleetRider>> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<unknown>(`/delivery/admin/riders/${suffix}`, { bypassCache: true });
    return normalizePaginatedResponse<FleetRider>(res) as PaginatedResponse<FleetRider>;
  },

  async getAdminRiderDetail(id: string): Promise<{
    success: boolean;
    rider: FleetRider;
    performance: { total_assigned: number; completed_deliveries: number; failed_deliveries: number; completion_rate: number };
    active_assignments: FleetAssignment[];
    delivery_history: FleetAssignment[];
    earnings_history: RiderEarningRecord[];
  }> {
    const res = await httpClient.request<any>(`/delivery/admin/riders/${id}/`, { bypassCache: true });
    return {
      ...res,
      active_assignments: toSafeArray<FleetAssignment>(res?.active_assignments),
      delivery_history: toSafeArray<FleetAssignment>(res?.delivery_history),
      earnings_history: toSafeArray<RiderEarningRecord>(res?.earnings_history),
    };
  },

  performRiderAction(id: string, action: 'approve' | 'reject' | 'suspend' | 'activate' | 'deactivate', reason = ''): Promise<{ success: boolean; rider: FleetRider }> {
    return httpClient.request(`/delivery/admin/riders/${id}/${action}/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async getDispatchQueue(): Promise<{
    success: boolean;
    queue: FleetAssignment[];
    preparing_suborders: Array<{
      sub_order_id: string;
      sub_order_number: string;
      order_number: string;
      status: string;
      store_name: string;
      order_value: number;
      payment_method: string;
      created_at: string;
    }>;
    eligible_riders: FleetRider[];
  }> {
    const res = await httpClient.request<any>('/delivery/admin/dispatch-queue/', { bypassCache: true });
    return {
      ...res,
      queue: toSafeArray<FleetAssignment>(res?.queue),
      preparing_suborders: toSafeArray(res?.preparing_suborders),
      eligible_riders: toSafeArray<FleetRider>(res?.eligible_riders),
    };
  },

  async getAdminAssignments(params?: { status?: string; search?: string; rider_id?: string; page?: number }): Promise<PaginatedResponse<FleetAssignment>> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    if (params?.rider_id) qs.set('rider_id', params.rider_id);
    if (params?.page) qs.set('page', String(params.page));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<unknown>(`/delivery/admin/assignments/${suffix}`, { bypassCache: true });
    return normalizePaginatedResponse<FleetAssignment>(res) as PaginatedResponse<FleetAssignment>;
  },

  async getAdminAssignmentDetail(id: string): Promise<{
    success: boolean;
    assignment: FleetAssignment;
    eligible_riders: FleetRider[];
  }> {
    const res = await httpClient.request<any>(`/delivery/admin/assignments/${id}/`, { bypassCache: true });
    return {
      ...res,
      eligible_riders: toSafeArray<FleetRider>(res?.eligible_riders),
    };
  },

  assignRider(payload: { assignment_id?: string; sub_order_id?: string; rider_id: string; remarks?: string }): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request('/delivery/admin/assignments/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  autoAssignRider(assignmentId: string): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/admin/assignments/${assignmentId}/auto-assign/`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  reassignRider(assignmentId: string, rider_id: string, remarks = ''): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/admin/assignments/${assignmentId}/reassign/`, {
      method: 'POST',
      body: JSON.stringify({ rider_id, remarks }),
    });
  },

  cancelAssignment(assignmentId: string, reason: string): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/admin/assignments/${assignmentId}/cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async getAdminLiveLocations(): Promise<{
    success: boolean;
    gps_update_interval_seconds: number;
    gps_stale_threshold_seconds: number;
    riders: FleetLiveLocationItem[];
  }> {
    const res = await httpClient.request<any>('/delivery/admin/locations/', { bypassCache: true });
    return {
      ...res,
      riders: toSafeArray<FleetLiveLocationItem>(res?.riders).map((r) => ({
        ...r,
        route_trail: toSafeArray(r?.route_trail),
      })),
    };
  },

  async getAdminEarnings(params?: { status?: string; rider_id?: string; page?: number }): Promise<PaginatedResponse<RiderEarningRecord>> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.rider_id) qs.set('rider_id', params.rider_id);
    if (params?.page) qs.set('page', String(params.page));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<unknown>(`/delivery/admin/earnings/${suffix}`, { bypassCache: true });
    return normalizePaginatedResponse<RiderEarningRecord>(res) as PaginatedResponse<RiderEarningRecord>;
  },

  markEarningPaid(earningId: string, payout_reference = '', remarks = ''): Promise<{ success: boolean; earning: RiderEarningRecord }> {
    return httpClient.request(`/delivery/admin/earnings/${earningId}/pay/`, {
      method: 'POST',
      body: JSON.stringify({ payout_reference, remarks }),
    });
  },

  async getAdminCODSettlements(params?: { status?: string; rider_id?: string; page?: number }): Promise<PaginatedResponse<CODSettlementRecord>> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.rider_id) qs.set('rider_id', params.rider_id);
    if (params?.page) qs.set('page', String(params.page));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<unknown>(`/delivery/admin/cod-settlements/${suffix}`, { bypassCache: true });
    const normalized = normalizePaginatedResponse<CODSettlementRecord>(res) as PaginatedResponse<CODSettlementRecord>;
    normalized.results = normalized.results.map((s) => ({ ...s, items: toSafeArray(s?.items) }));
    return normalized;
  },

  verifyCODSettlement(settlementId: string, approve: boolean, remarks = ''): Promise<{ success: boolean; settlement: CODSettlementRecord }> {
    const action = approve ? 'verify' : 'reject';
    return httpClient.request(`/delivery/admin/cod-settlements/${settlementId}/${action}/`, {
      method: 'POST',
      body: JSON.stringify({ remarks }),
    });
  },

  async getAdminReports(params?: { from?: string; to?: string; rider_id?: string; status?: string }): Promise<{
    success: boolean;
    summary: Record<string, number>;
    rider_performance: Array<{
      id: string;
      rider_code: string;
      full_name: string;
      availability_status: string;
      is_online: boolean;
      total_assignments: number;
      completed_deliveries: number;
      failed_deliveries: number;
      success_rate: number;
      earnings_total: number;
      cod_collected: number;
      rating: number;
    }>;
    recent_deliveries: FleetAssignment[];
  }> {
    const qs = new URLSearchParams();
    if (params?.from) qs.set('from', params.from);
    if (params?.to) qs.set('to', params.to);
    if (params?.rider_id) qs.set('rider_id', params.rider_id);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<any>(`/delivery/admin/reports/${suffix}`, { bypassCache: true });
    return {
      ...res,
      rider_performance: toSafeArray(res?.rider_performance),
      recent_deliveries: toSafeArray<FleetAssignment>(res?.recent_deliveries),
    };
  },

  async downloadReportsCsv(params?: { from?: string; to?: string; rider_id?: string; status?: string }) {
    const qs = new URLSearchParams();
    qs.set('export', 'csv');
    if (params?.from) qs.set('from', params.from);
    if (params?.to) qs.set('to', params.to);
    if (params?.rider_id) qs.set('rider_id', params.rider_id);
    if (params?.status) qs.set('status', params.status);
    const token = httpClient.getAdminToken() || httpClient.getToken();
    const res = await fetch(`${ENVIRONMENT.API_BASE_URL}/delivery/admin/reports/?${qs.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to export CSV report');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oyopasal-delivery-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Rider Portal APIs
  async getRiderDashboard(): Promise<{
    success: boolean;
    rider: FleetRider;
    stats: {
      today_completed: number;
      pending_requests: number;
      active_assignments: number;
      total_deliveries: number;
      failed_deliveries: number;
      unread_notifications: number;
    };
    earnings: { daily: number; weekly: number; monthly: number; pending: number; paid: number };
    cod_pending_settlement: number;
    gps_update_interval_seconds: number;
    active_assignments: FleetAssignment[];
  }> {
    const res = await httpClient.request<any>('/delivery/rider/dashboard/', { bypassCache: true });
    return {
      ...res,
      active_assignments: toSafeArray<FleetAssignment>(res?.active_assignments),
    };
  },

  getRiderProfile(): Promise<{ success: boolean; rider: FleetRider }> {
    return httpClient.request('/delivery/rider/profile/', { bypassCache: true });
  },

  updateRiderProfile(payload: { location_sharing_enabled?: boolean; address?: string }): Promise<{ success: boolean; rider: FleetRider }> {
    return httpClient.request('/delivery/rider/profile/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateRiderAvailability(payload: {
    is_online?: boolean;
    availability_status?: 'OFFLINE' | 'AVAILABLE' | 'BUSY';
    location_sharing_enabled?: boolean;
  }): Promise<{ success: boolean; is_online: boolean; availability_status: string; location_sharing_enabled: boolean }> {
    return httpClient.request('/delivery/rider/availability/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  pushRiderLocation(payload: {
    lat: number;
    lng: number;
    speed_kmh?: number;
    heading?: number | null;
    accuracy_meters?: number | null;
    assignment_id?: string;
  }): Promise<{ success: boolean; throttled?: boolean; lat: number; lng: number; recorded_at: string }> {
    return httpClient.request('/delivery/rider/location/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getRiderAssignments(params?: { scope?: 'pending' | 'active' | 'history'; status?: string; page?: number }): Promise<PaginatedResponse<FleetAssignment>> {
    const qs = new URLSearchParams();
    if (params?.scope) qs.set('scope', params.scope);
    if (params?.status) qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const res = await httpClient.request<unknown>(`/delivery/rider/assignments/${suffix}`, { bypassCache: true });
    return normalizePaginatedResponse<FleetAssignment>(res) as PaginatedResponse<FleetAssignment>;
  },

  getRiderAssignmentDetail(id: string): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/`, { bypassCache: true });
  },

  acceptRiderAssignment(id: string): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/accept/`, { method: 'POST', body: JSON.stringify({}) });
  },

  rejectRiderAssignment(id: string, reason: string): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/reject/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  markRiderArrivedPickup(id: string, coords?: { lat: number; lng: number }): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/arrived-pickup/`, {
      method: 'POST',
      body: JSON.stringify(coords || {}),
    });
  },

  confirmRiderPickup(id: string, coords?: { lat: number; lng: number }): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/pickup/`, {
      method: 'POST',
      body: JSON.stringify(coords || {}),
    });
  },

  startRiderDelivery(id: string, coords?: { lat: number; lng: number }): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/start-delivery/`, {
      method: 'POST',
      body: JSON.stringify(coords || {}),
    });
  },

  markRiderArrivedCustomer(id: string, coords?: { lat: number; lng: number }): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/arrived-customer/`, {
      method: 'POST',
      body: JSON.stringify(coords || {}),
    });
  },

  resendDeliveryOtp(id: string): Promise<{ success: boolean; sent: boolean }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/resend-otp/`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  completeRiderDelivery(
    id: string,
    payload: {
      otp_code?: string;
      recipient_name?: string;
      notes?: string;
      cod_collected?: boolean;
      lat?: number;
      lng?: number;
      photoFile?: File | null;
    }
  ): Promise<{ success: boolean; assignment: FleetAssignment }> {
    if (payload.photoFile) {
      const fd = new FormData();
      if (payload.otp_code) fd.append('otp_code', payload.otp_code);
      if (payload.recipient_name) fd.append('recipient_name', payload.recipient_name);
      if (payload.notes) fd.append('notes', payload.notes);
      fd.append('cod_collected', String(payload.cod_collected ?? true));
      if (payload.lat !== undefined) fd.append('lat', String(payload.lat));
      if (payload.lng !== undefined) fd.append('lng', String(payload.lng));
      fd.append('photo', payload.photoFile);
      return httpClient.request(`/delivery/rider/assignments/${id}/complete/`, {
        method: 'POST',
        body: fd,
      });
    }
    return httpClient.request(`/delivery/rider/assignments/${id}/complete/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  reportRiderFailedDelivery(
    id: string,
    payload: {
      failure_reason: string;
      explanation?: string;
      return_to_vendor?: boolean;
      lat?: number;
      lng?: number;
    }
  ): Promise<{ success: boolean; assignment: FleetAssignment }> {
    return httpClient.request(`/delivery/rider/assignments/${id}/failed/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getRiderEarnings(): Promise<{
    success: boolean;
    summary: { completed_deliveries: number; daily: number; weekly: number; monthly: number; pending: number; paid: number };
    results: RiderEarningRecord[];
  }> {
    const res = await httpClient.request<any>('/delivery/rider/earnings/', { bypassCache: true });
    return {
      ...res,
      results: toSafeArray<RiderEarningRecord>(res?.results),
    };
  },

  async getRiderCODSummary(): Promise<{
    success: boolean;
    summary: { total_cod_collected: number; unsettled_cod: number; pending_verification: number; verified_settled: number };
    unsettled_assignments: FleetAssignment[];
    settlements: CODSettlementRecord[];
  }> {
    const res = await httpClient.request<any>('/delivery/rider/cod-settlements/', { bypassCache: true });
    return {
      ...res,
      unsettled_assignments: toSafeArray<FleetAssignment>(res?.unsettled_assignments),
      settlements: toSafeArray<CODSettlementRecord>(res?.settlements).map((s) => ({
        ...s,
        items: toSafeArray(s?.items),
      })),
    };
  },

  submitRiderCODSettlement(assignment_ids: string[], remarks = ''): Promise<{
    success: boolean;
    message: string;
    settlement: CODSettlementRecord;
  }> {
    return httpClient.request('/delivery/rider/cod-settlements/', {
      method: 'POST',
      body: JSON.stringify({ assignment_ids, remarks }),
    });
  },
};
