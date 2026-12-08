import { DRFPaginatedResponse, Product } from '../types';
import { normalizePaginatedResponse, toSafeArray } from '../utils/safeArray';
import { httpClient } from './httpClient';

export const wishlistService = {
  async getWishlist(): Promise<DRFPaginatedResponse<Product>> {
    const res = await httpClient.request<unknown>('/wishlist/');
    return normalizePaginatedResponse<Product>(res);
  },

  async toggleWishlist(productId: string): Promise<{ product_id: string; is_wishlisted: boolean; wishlist_ids: string[] }> {
    const res = await httpClient.request<{
      product_id?: string;
      is_wishlisted?: boolean;
      wishlist_ids?: unknown;
    }>('/wishlist/toggle/', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId }),
    });
    return {
      product_id: res?.product_id ?? productId,
      is_wishlisted: Boolean(res?.is_wishlisted),
      wishlist_ids: toSafeArray<string>(res?.wishlist_ids),
    };
  },
};
