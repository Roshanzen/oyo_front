import { Advertisement, DRFPaginatedResponse, HeroBanner, Promotion, PublicSettings, StoreDetail, Vendor } from '../types';
import { extractResultsArray, normalizePaginatedResponse } from '../utils/safeArray';
import { httpClient, RequestOptions } from './httpClient';

export const vendorService = {
  getStoreBySlug(slug: string, options?: RequestOptions): Promise<StoreDetail> {
    return httpClient.request<StoreDetail>(`/stores/${encodeURIComponent(slug)}/`, {
      cacheTtlMs: 5000,
      ...options,
    });
  },

  async getHeroBanners(options?: RequestOptions): Promise<HeroBanner[]> {
    const res = await httpClient.request<unknown>('/hero-banners/', {
      cacheTtlMs: 2000,
      ...options,
    });
    return extractResultsArray<HeroBanner>(res);
  },
  async getVendors(
    options?: RequestOptions,
    coords?: { lat: number; lng: number } | null
  ): Promise<DRFPaginatedResponse<Vendor>> {
    const qs =
      coords && typeof coords.lat === 'number' && typeof coords.lng === 'number'
        ? `?lat=${coords.lat}&lng=${coords.lng}`
        : '';
    const res = await httpClient.request<unknown>(`/vendors/${qs}`, {
      cacheTtlMs: 30000,
      ...options,
    });
    return normalizePaginatedResponse<Vendor>(res);
  },

  async getStores(
    params?: { lat?: number; lng?: number; ordering?: string },
    options?: RequestOptions
  ): Promise<DRFPaginatedResponse<Vendor>> {
    const query = new URLSearchParams();
    if (params?.lat !== undefined && Number.isFinite(params.lat)) query.set('lat', String(params.lat));
    if (params?.lng !== undefined && Number.isFinite(params.lng)) query.set('lng', String(params.lng));
    if (params?.ordering) query.set('ordering', params.ordering);
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await httpClient.request<unknown>(`/stores/${qs}`, {
      cacheTtlMs: 30000,
      ...options,
    });
    return normalizePaginatedResponse<Vendor>(res);
  },

  registerVendor(data: {
    store_name: string;
    category: string;
    city?: string;
    area: string;
    contact_person: string;
    phone: string;
    email?: string;
    password?: string;
    daily_orders?: string;
    pan_vat_number?: string;
  }): Promise<{ success: boolean; message: string; vendor: Vendor }> {
    return httpClient.request('/auth/register-vendor/', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        owner_name: data.contact_person,
        store_category: data.category,
        store_address: `${data.area}${data.city ? ', ' + data.city : ''}`,
        email_or_phone: data.email || data.phone,
      }),
    });
  },

  async getPromotions(placement?: string, options?: RequestOptions): Promise<DRFPaginatedResponse<Promotion>> {
    const qs = placement ? `?placement=${encodeURIComponent(placement)}` : '';
    const res = await httpClient.request<unknown>(`/promotions/${qs}`, {
      cacheTtlMs: 20000,
      ...options,
    });
    return normalizePaginatedResponse<Promotion>(res);
  },

  async getAdvertisements(placement?: string, options?: RequestOptions): Promise<{ count: number; results: Advertisement[] }> {
    const qs = placement ? `?placement=${encodeURIComponent(placement)}` : '';
    const res = await httpClient.request<unknown>(`/advertisements/${qs}`, {
      cacheTtlMs: 20000,
      ...options,
    });
    return normalizePaginatedResponse<Advertisement>(res);
  },

  trackAdvertisementClick(id: string | number): Promise<{ success: boolean }> {
    return httpClient.request(`/advertisements/${id}/click/`, { method: 'POST' });
  },

  getPublicSettings(options?: RequestOptions): Promise<PublicSettings> {
    return httpClient.request<PublicSettings>('/settings/public/', {
      cacheTtlMs: 60000,
      ...options,
    });
  },
};
