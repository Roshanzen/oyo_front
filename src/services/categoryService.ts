import { Category, DRFPaginatedResponse } from '../types';
import { httpClient, RequestOptions } from './httpClient';

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
  parent_id?: string | null;
  ordering?: number;
  is_active?: boolean;
  is_edible?: boolean;
  category_group?: 'fresh_food' | 'retail' | string;
  description?: string;
  icon_url?: string;
  image_url?: string;
  image?: File | null;
  clear_image?: boolean;
}

const BLOCKED_SHARE_LINK_MARKERS = [
  'share.google',
  'photos.app.goo.gl',
  'google.com/imgres',
  'google.com/search',
];

export function validateCategoryImageUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (BLOCKED_SHARE_LINK_MARKERS.some((marker) => lower.includes(marker))) {
    return 'Please paste a direct image URL (not a share or search link).';
  }
  const hasValidPrefix =
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('/media/') ||
    lower.startsWith('media/') ||
    lower.startsWith('/uploads/') ||
    lower.startsWith('uploads/') ||
    lower.startsWith('data:image/');
  if (!hasValidPrefix) {
    return 'Please enter a valid direct image URL starting with https:// or /media/.';
  }
  return null;
}

export function buildCategoryRequestBody(
  payload: Partial<CreateCategoryPayload>
): FormData | string {
  if (typeof FormData !== 'undefined' && payload.image instanceof File) {
    const formData = new FormData();
    if (payload.name !== undefined) formData.append('name', payload.name);
    if (payload.slug !== undefined) formData.append('slug', payload.slug);
    if (payload.parent_id !== undefined) {
      formData.append('parent_id', payload.parent_id ?? '');
    }
    if (payload.ordering !== undefined) {
      formData.append('ordering', String(payload.ordering));
    }
    if (payload.is_active !== undefined) {
      formData.append('is_active', String(Boolean(payload.is_active)));
    }
    if (payload.is_edible !== undefined) {
      formData.append('is_edible', String(Boolean(payload.is_edible)));
      formData.append('category_group', payload.is_edible ? 'fresh_food' : 'retail');
    } else if (payload.category_group !== undefined) {
      formData.append('category_group', payload.category_group);
    }
    if (payload.description !== undefined) formData.append('description', payload.description);
    if (payload.icon_url !== undefined) formData.append('icon_url', payload.icon_url);
    if (payload.image_url !== undefined) formData.append('image_url', payload.image_url);
    if (payload.clear_image) formData.append('clear_image', 'true');
    formData.append('image', payload.image);
    return formData;
  }

  const jsonPayload: Record<string, unknown> = { ...payload };
  delete jsonPayload.image;
  return JSON.stringify(jsonPayload);
}

export const categoryService = {
  async getCategories(options?: RequestOptions): Promise<DRFPaginatedResponse<Category>> {
    const data = await httpClient.request<unknown>('/categories/', {
      cacheTtlMs: 30000,
      ...options,
    });
    if (Array.isArray(data)) {
      return {
        count: data.length,
        next: null,
        previous: null,
        results: data,
      };
    }
    const paginated = data as Partial<DRFPaginatedResponse<Category>> | undefined;
    return {
      count: paginated?.count ?? (paginated?.results?.length ?? 0),
      next: paginated?.next ?? null,
      previous: paginated?.previous ?? null,
      results: Array.isArray(paginated?.results) ? paginated.results : [],
    };
  },

  async createCategory(
    payload: CreateCategoryPayload,
    options?: RequestOptions
  ): Promise<{ success: boolean; category: Category; message?: string }> {
    const body = buildCategoryRequestBody(payload);
    const data = await httpClient.request<{ success: boolean; category: Category; message?: string }>(
      '/admin/categories/',
      {
        method: 'POST',
        body,
        bypassCache: true,
        authScope: 'admin',
        ...options,
      },
      false
    );
    httpClient.clearCache('/categories');
    httpClient.clearCache('/admin/categories');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('categories:updated', { detail: data.category }));
    }
    return data;
  },

  async updateCategory(
    idOrSlug: string,
    payload: Partial<CreateCategoryPayload>,
    options?: RequestOptions
  ): Promise<{ success: boolean; category: Category; message?: string }> {
    const body = buildCategoryRequestBody(payload);
    const data = await httpClient.request<{ success: boolean; category: Category; message?: string }>(
      `/admin/categories/${encodeURIComponent(idOrSlug)}/`,
      {
        method: 'PATCH',
        body,
        bypassCache: true,
        authScope: 'admin',
        ...options,
      },
      false
    );
    httpClient.clearCache('/categories');
    httpClient.clearCache('/admin/categories');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('categories:updated', { detail: data.category }));
    }
    return data;
  },

  async deleteCategory(
    idOrSlug: string,
    options?: RequestOptions
  ): Promise<{ success: boolean; message?: string }> {
    await httpClient.request(
      `/admin/categories/${encodeURIComponent(idOrSlug)}/`,
      {
        method: 'DELETE',
        bypassCache: true,
        authScope: 'admin',
        ...options,
      },
      false
    );
    httpClient.clearCache('/categories');
    httpClient.clearCache('/admin/categories');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('categories:updated'));
    }
    return { success: true };
  },
};
