import {
  DeliveryTrackingTelemetry,
  InventoryMovementItem,
  Product,
  SellerAnalyticsResponse,
  SellerDashboardResponse,
  SellerFulfillmentItem,
  SellerReviewItem,
  SellerSettlementItem,
  StoreProfileData,
  Vendor,
} from '../types';
import { httpClient, RequestOptions } from './httpClient';

export const sellerService = {
  getSellerDashboard(vendorId?: string, options?: RequestOptions): Promise<SellerDashboardResponse> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request<SellerDashboardResponse>(`/seller/dashboard/${qs}`, options, true);
  },

  getSellerAnalytics(vendorId?: string, months = 6, options?: RequestOptions): Promise<SellerAnalyticsResponse> {
    const qs = new URLSearchParams();
    if (vendorId) qs.set('vendor_id', vendorId);
    qs.set('months', String(months));
    return httpClient.request<SellerAnalyticsResponse>(`/seller/analytics/?${qs.toString()}`, options, true);
  },

  getSellerProducts(vendorId?: string, options?: RequestOptions): Promise<{ count: number; results: Product[] }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(`/seller/products/${qs}`, options, true);
  },

  createSellerProduct(data: {
    vendor_id?: string;
    name: string;
    category_slug: string;
    unit: string;
    original_price: number;
    discounted_price: number;
    stock?: number;
    low_stock_threshold?: number;
    is_organic?: boolean;
    description?: string;
    image_url?: string;
    gallery_urls?: string[];
    images?: string[];
    sections?: string[];
    showcase_sections?: string[];
    variants?: any[];
  }): Promise<{ success: boolean; message: string; product: Product }> {
    return httpClient.request(
      '/seller/products/',
      { method: 'POST', body: JSON.stringify(data) },
      true
    );
  },

  getSellerProductDetail(productId: string): Promise<{ success: boolean; product: Product }> {
    return httpClient.request(`/seller/products/${productId}/`, undefined, true);
  },

  updateSellerProduct(
    productId: string,
    data: Partial<Product> & Record<string, unknown> & { images?: string[]; gallery_urls?: string[]; variants?: any[] }
  ): Promise<{ success: boolean; product: Product }> {
    return httpClient.request(
      `/seller/products/${productId}/`,
      { method: 'PATCH', body: JSON.stringify(data) },
      true
    );
  },

  toggleProductStock(productId: string, variantId?: string): Promise<{ success: boolean; in_stock: boolean; product: Product }> {
    return httpClient.request(
      `/seller/products/${productId}/toggle-stock/`,
      { method: 'PATCH', body: JSON.stringify(variantId ? { variant_id: variantId } : {}) },
      true
    );
  },

  restockProduct(
    productId: string,
    addStock = 25,
    variantId?: string
  ): Promise<{ success: boolean; message: string; stock: number; in_stock: boolean; product: Product }> {
    return httpClient.request(
      `/seller/products/${productId}/restock/`,
      { method: 'PATCH', body: JSON.stringify({ add_stock: addStock, ...(variantId ? { variant_id: variantId } : {}) }) },
      true
    );
  },

  deleteProduct(productId: string): Promise<{ success: boolean; message: string }> {
    return httpClient.request(`/seller/products/${productId}/`, { method: 'DELETE' }, true);
  },

  addSellerProductImage(
    productId: string,
    image_url: string,
    is_primary = false
  ): Promise<{ success: boolean; product: Product }> {
    return httpClient.request(
      `/seller/products/${productId}/images/`,
      { method: 'POST', body: JSON.stringify({ image_url, is_primary }) },
      true
    );
  },

  deleteSellerProductImage(productId: string, imageId: string | number): Promise<{ success: boolean; product: Product }> {
    return httpClient.request(`/seller/products/${productId}/images/${imageId}/`, { method: 'DELETE' }, true);
  },

  getSellerReviews(
    vendorId?: string,
    options?: RequestOptions
  ): Promise<{ count: number; average_rating: number; results: SellerReviewItem[] }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(`/seller/reviews/${qs}`, options, true);
  },

  getSellerInventoryMovements(vendorId?: string, options?: RequestOptions): Promise<{ count: number; results: InventoryMovementItem[] }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(`/seller/inventory/movements/${qs}`, options, true);
  },

  getSellerOrders(vendorId?: string, options?: RequestOptions): Promise<{ count: number; results: SellerFulfillmentItem[] }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(`/seller/orders/${qs}`, options, true);
  },

  getSellerOrderDetail(
    fulfillmentId: string | number,
    vendorId?: string,
    options?: RequestOptions
  ): Promise<{ success: boolean; order: SellerFulfillmentItem }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(`/seller/orders/${encodeURIComponent(String(fulfillmentId))}/${qs}`, options, true);
  },

  updateSellerFulfillmentStatus(
    fulfillmentId: string | number,
    status: 'CONFIRMED_BY_VENDOR' | 'PACKED_BY_VENDOR' | 'READY_FOR_RIDER_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'REJECTED' | string,
    vendorId?: string
  ): Promise<{ success: boolean; status: string }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(
      `/seller/orders/${fulfillmentId}/status/${qs}`,
      { method: 'PATCH', body: JSON.stringify({ status, new_status: status }) },
      true
    );
  },

  getSellerOrderTracking(
    orderIdOrFulfillmentId: string | number,
    options?: RequestOptions
  ): Promise<DeliveryTrackingTelemetry> {
    return httpClient.request<DeliveryTrackingTelemetry>(
      `/orders/${orderIdOrFulfillmentId}/tracking/`,
      options,
      true
    );
  },

  getSellerStore(vendorId?: string, options?: RequestOptions): Promise<{ vendor: Vendor; settlements: SellerSettlementItem[] }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(`/seller/store/${qs}`, options, true);
  },

  updateSellerStore(
    payload: {
      description?: string;
      is_online?: boolean;
      open_time?: string;
      close_time?: string;
      phone?: string;
      area?: string;
      eta?: string;
      logo_url?: string;
      cover_image_url?: string;
    },
    vendorId?: string
  ): Promise<{ success: boolean; vendor: Vendor }> {
    const qs = vendorId ? `?vendor_id=${encodeURIComponent(vendorId)}` : '';
    return httpClient.request(
      `/seller/store/${qs}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    );
  },

  getSellerStoreProfile(options?: RequestOptions): Promise<{ success: boolean; store: StoreProfileData }> {
    return httpClient.request('/seller/store-profile/', options, true);
  },

  updateSellerStoreProfile(
    formData: FormData | Record<string, unknown>,
    options?: RequestOptions
  ): Promise<{ success: boolean; message?: string; store: StoreProfileData }> {
    const isForm = typeof FormData !== 'undefined' && formData instanceof FormData;
    return httpClient.request(
      '/seller/store-profile/',
      {
        method: 'PATCH',
        body: isForm ? formData : JSON.stringify(formData),
        ...options,
      },
      true
    );
  },

  downloadBulkTemplate(fileFormat: 'csv' | 'xlsx' = 'csv'): Promise<void> {
    return httpClient.downloadFile(
      `/seller/products/bulk/template/?file_format=${fileFormat}`,
      `oyopasal-products-template.${fileFormat}`,
      true
    );
  },

  exportBulkProducts(fileFormat: 'csv' | 'xlsx' = 'csv'): Promise<void> {
    return httpClient.downloadFile(
      `/seller/products/bulk/export/?file_format=${fileFormat}`,
      `oyopasal-catalog.${fileFormat}`,
      true
    );
  },

  importBulkProducts(file: File): Promise<{
    success: boolean;
    created: number;
    skipped: number;
    errors: string[];
    message?: string;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    return httpClient.request(
      '/seller/products/bulk/import/',
      { method: 'POST', body: formData },
      true
    );
  },

  getSellerOrdersFiltered(
    statusFilter = 'ALL',
    options?: RequestOptions
  ): Promise<{ results: import('../types').SellerFulfillmentItem[]; count?: number }> {
    const qs = statusFilter && statusFilter !== 'ALL' ? `?status=${encodeURIComponent(statusFilter)}` : '';
    return httpClient.request(`/seller/orders/${qs}`, options, true);
  },

  getSellerWithdrawals(): Promise<import('../types').SellerWithdrawalsResponse> {
    return httpClient.request('/seller/withdrawals/', { bypassCache: true }, true);
  },

  requestSellerWithdrawal(payload: {
    amount: number;
    remarks?: string;
    bank_name?: string;
    bank_account_name?: string;
    bank_account_number?: string;
    bank_branch?: string;
  }): Promise<{ success: boolean; message: string; withdrawal?: import('../types').SellerWithdrawalItem }> {
    return httpClient.post('/seller/withdrawals/', payload, undefined, true);
  },

  updateSellerBankDetails(
    payload: Partial<import('../types').SellerBankDetails>
  ): Promise<{ success: boolean; message: string }> {
    return httpClient.patch('/seller/bank-details/', payload, undefined, true);
  },

  downloadFinancialStatement(fileFormat: 'csv' | 'pdf' = 'pdf'): Promise<void> {
    return httpClient.downloadFile(
      `/seller/statements/export/?file_format=${fileFormat}`,
      `oyopasal-statement.${fileFormat}`,
      true
    );
  },

  getSellerCustomers(params?: {
    search?: string;
    repeat_only?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<{
    success: boolean;
    count: number;
    page?: number;
    page_size?: number;
    repeat_count: number;
    customers: import('../types').SellerCustomerItem[];
  }> {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.repeat_only) qs.set('repeat_only', 'true');
    if (params?.page) qs.set('page', String(params.page));
    if (params?.page_size) qs.set('page_size', String(params.page_size));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return httpClient.request(`/seller/customers/${suffix}`, { bypassCache: true }, true);
  },

  exportSellerCustomers(params?: {
    search?: string;
    repeat_only?: boolean;
    format?: 'xlsx' | 'csv';
  }): Promise<void> {
    const qs = new URLSearchParams();
    const fmt = params?.format || 'xlsx';
    qs.set('file_format', fmt);
    if (params?.search) qs.set('search', params.search);
    if (params?.repeat_only) qs.set('repeat_only', 'true');
    return httpClient.downloadFile(
      `/seller/customers/export/?${qs.toString()}`,
      `oyopasal-customers.${fmt}`,
      true
    );
  },

  importSellerCustomers(file: File): Promise<{
    success: boolean;
    imported_count: number;
    updated_count: number;
    skipped_count: number;
    errors?: string[];
    message: string;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    return httpClient.request(
      '/seller/customers/import/',
      {
        method: 'POST',
        body: formData,
      },
      true
    );
  },

  downloadSellerCustomersTemplate(): Promise<void> {
    return httpClient.downloadFile(
      '/seller/customers/import-template/',
      'oyopasal-customer-import-template.xlsx',
      true
    );
  },

  getSellerMarketing(): Promise<import('../types').SellerMarketingResponse> {
    return httpClient.request('/seller/marketing/', { bypassCache: true }, true);
  },

  createSellerCoupon(payload: {
    code: string;
    discount_type: 'PERCENTAGE' | 'FIXED';
    discount_value: number;
    min_order_amount?: number;
    usage_limit?: number;
    valid_until?: string;
  }): Promise<{ success: boolean; coupon?: import('../types').SellerCouponItem }> {
    return httpClient.post('/seller/marketing/', { action: 'create_coupon', ...payload }, undefined, true);
  },

  createSellerCampaignRequest(payload: {
    request_type: 'DISCOUNT_OFFER' | 'FESTIVAL_OFFER' | 'FEATURED_PRODUCT' | 'PROMO_BANNER';
    title: string;
    description?: string;
    product_id?: string;
    discount_percentage?: number;
    banner_image_url?: string;
  }): Promise<{ success: boolean; campaign?: import('../types').SellerCampaignRequestItem }> {
    return httpClient.post('/seller/marketing/', payload, undefined, true);
  },
};
