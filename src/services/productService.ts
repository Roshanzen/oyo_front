import {
  AutocompleteCategory,
  AutocompleteSuggestion,
  Brand,
  DbStatusResponse,
  DRFPaginatedResponse,
  Product,
  ReviewItem,
  StoreOfferComparison,
} from '../types';
import { normalizePaginatedResponse, extractResultsArray, toSafeArray } from '../utils/safeArray';
import { httpClient, RequestOptions } from './httpClient';

export interface ProductQueryParams {
  category?: string;
  brand?: string;
  vendor?: string;
  section?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  ordering?: string;
  page?: number;
  page_size?: number;
  in_stock?: boolean;
  lat?: number;
  lng?: number;
}

export const productService = {
  getDbStatus(options?: RequestOptions): Promise<DbStatusResponse> {
    return httpClient.request<DbStatusResponse>('/db/status/', options);
  },

  async getProducts(params?: ProductQueryParams, options?: RequestOptions): Promise<DRFPaginatedResponse<Product>> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query.append(key, String(val));
        }
      });
    }
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await httpClient.request<unknown>(`/products/${qs}`, options);
    return normalizePaginatedResponse<Product>(res);
  },

  getProductById(id: string, options?: RequestOptions): Promise<Product> {
    return httpClient.request<Product>(`/products/${id}/`, options);
  },

  async getSimilarProducts(id: string, options?: RequestOptions): Promise<DRFPaginatedResponse<Product>> {
    const res = await httpClient.request<unknown>(`/products/${id}/similar/`, options);
    return normalizePaginatedResponse<Product>(res);
  },

  async getProductReviews(id: string, options?: RequestOptions): Promise<{ count: number; average_rating: number; results: ReviewItem[] }> {
    const res = await httpClient.request<{ average_rating?: number } & Record<string, unknown>>(
      `/products/${id}/reviews/`,
      options
    );
    const normalized = normalizePaginatedResponse<ReviewItem>(res);
    return {
      ...normalized,
      average_rating: typeof res?.average_rating === 'number' ? res.average_rating : 0,
    };
  },

  submitProductReview(
    id: string,
    payload: { rating: number; title?: string; comment: string }
  ): Promise<{ success: boolean; review: ReviewItem }> {
    return httpClient.request(`/products/${id}/reviews/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getAutocomplete(query: string): Promise<{
    suggestions: AutocompleteSuggestion[];
    categories: AutocompleteCategory[];
  }> {
    const res = await httpClient.request<{ suggestions?: unknown; categories?: unknown }>(
      `/products/autocomplete/?q=${encodeURIComponent(query)}`
    );
    return {
      suggestions: toSafeArray<AutocompleteSuggestion>(res?.suggestions),
      categories: toSafeArray<AutocompleteCategory>(res?.categories),
    };
  },

  async getBrands(options?: RequestOptions): Promise<Brand[]> {
    const res = await httpClient.request<unknown>('/brands/', {
      cacheTtlMs: 30000,
      ...options,
    });
    return extractResultsArray<Brand>(res);
  },

  async compareProductStores(
    slugOrId: string,
    coords?: { lat: number; lng: number } | null,
    options?: RequestOptions
  ): Promise<{ count: number; offers: StoreOfferComparison[] }> {
    const qs =
      coords && typeof coords.lat === 'number' && typeof coords.lng === 'number'
        ? `?lat=${coords.lat}&lng=${coords.lng}`
        : '';
    const res = await httpClient.request<{ count?: number; offers?: unknown }>(
      `/products/${slugOrId}/compare-stores/${qs}`,
      options
    );
    return {
      count: typeof res?.count === 'number' ? res.count : 0,
      offers: toSafeArray<StoreOfferComparison>(res?.offers),
    };
  },
};
