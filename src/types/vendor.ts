export interface Vendor {
  id: string;
  db_id?: number;
  name: string;
  slug: string;
  rating: number;
  delivery_time_mins: string;
  verified: boolean;
  is_verified?: boolean;
  is_approved?: boolean;
  status?: string;
  kyc_status?: string;
  approval_status?: 'pending' | 'approved' | 'rejected' | 'suspended';
  commission_rate?: number;
  is_online?: boolean;
  open_time?: string;
  close_time?: string;
  phone?: string;
  email?: string;
  notification_email?: string;
  area?: string;
  city?: string;
  description?: string;
  distance_km?: number;
  location?: string;
  image?: string;
  logo_url?: string;
  cover_image_url?: string;
  tags?: string[];
  lat?: number;
  lng?: number;
  max_local_delivery_km?: number;
}

export interface StoreDetail {
  id: string;
  name: string;
  store_name?: string;
  slug: string;
  description?: string;
  short_description?: string;
  logo_url?: string;
  banner_url?: string;
  logo?: string;
  banner?: string;
  cover_banner?: string;
  contact_email?: string;
  notification_email?: string;
  contact_phone?: string;
  phone?: string;
  email?: string;
  address?: string;
  area_ward?: string;
  business_hours?: Record<string, string>;
  latitude?: number | null;
  longitude?: number | null;
  max_local_delivery_km?: number;
  shipping_policy?: string;
  return_policy?: string;
  is_active: boolean;
  is_verified: boolean;
  verified?: boolean;
  is_approved?: boolean;
  vendor_id?: string;
  vendor_name?: string;
  vendor_slug?: string;
  kyc_status?: string;
  rating?: number;
  delivery_time_mins?: string;
  open_time?: string;
  close_time?: string;
  opening_time?: string;
  closing_time?: string;
  is_open?: boolean;
  fulfillment_modes?: string;
  gallery?: string[];
  gallery_images?: StoreGalleryImageItem[];
  distance_km?: number;
  created_at?: string;
}

export interface SellerReviewItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  author_name: string;
  rating: number;
  title?: string | null;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface SellerAnalyticsResponse {
  vendor_id: string;
  period_months: number;
  summary: {
    total_revenue: number;
    total_orders: number;
    avg_order_value: number;
  };
  monthly_trend: {
    month: string;
    revenue: number;
    orders: number;
    netPayout: number;
  }[];
  top_products: {
    name: string;
    shortName: string;
    units: number;
    revenue: number;
  }[];
  category_breakdown: {
    category: string;
    revenue: number;
    units: number;
  }[];
  fulfillment_status_counts: { status: string; count: number }[];
}

export interface SellerFulfillmentItem {
  id?: string | number;
  fulfillment_id: string | number;
  order_id: string;
  order_number: string;
  vendor_id?: string;
  vendor_name?: string;
  status: string;
  parent_order_status: string;
  customer_name: string;
  customer_phone?: string;
  customer_area: string;
  delivery_address?: string;
  delivery_city?: string;
  delivery_option?: string;
  scheduled_date?: string | null;
  scheduled_time_slot?: string;
  alternate_phone?: string;
  notes?: string | null;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  total_amount?: number;
  items_count?: number;
  commission_amount: number;
  net_payout: number;
  created_at: string;
  items: {
    id: number | string;
    product_name: string;
    quantity: number;
    unit: string;
    unit_price: number;
    total_price?: number;
    total?: number;
    image?: string;
    image_url?: string;
    color?: string;
    size?: string;
    variant_name?: string;
  }[];
}

export interface InventoryMovementItem {
  id: number;
  product_name: string;
  delta: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  reference_id?: string | null;
  note?: string | null;
  created_at: string;
}

export interface SellerDashboardStats {
  total_products: number;
  in_stock_count: number;
  low_stock_count: number;
  pending_products?: number;
  total_orders: number;
  pending_orders: number;
  processing_orders?: number;
  completed_orders?: number;
  cancelled_orders?: number;
  today_sales?: number;
  monthly_sales?: number;
  total_sales?: number;
  total_revenue: number;
  total_commission: number;
  net_earnings: number;
  available_balance?: number;
  pending_payout?: number;
  withdrawable_balance?: number;
  commission_rate: number;
}

export interface SellerTopProduct {
  productId: number | null;
  productName: string;
  qty: number;
  rev: number;
}

export interface SellerLedgerEntry {
  id: number;
  vendorId: number;
  orderId: number | null;
  settlementId: number | null;
  entryType: string;
  amount: number;
  description: string;
  createdAt: string | null;
}

export interface SellerSettlementItem {
  id: number;
  vendorId: number;
  grossSales: number;
  commissionTotal: number;
  netPayout: number;
  status: string;
  payoutReference: string | null;
  paidAt: string | null;
  createdAt: string | null;
}

export interface SellerDashboardResponse {
  vendor: Vendor;
  approval_status: string;
  stats: SellerDashboardStats;
  top_products: SellerTopProduct[];
  recent_ledger: SellerLedgerEntry[];
  products: import('./product').Product[];
}

export interface StoreGalleryImageItem {
  id: string | number;
  url: string;
  caption?: string;
  sort_order: number;
}

export interface StoreProfileData {
  store_id: string;
  slug: string;
  store_name: string;
  short_description: string;
  address: string;
  area_ward: string;
  opening_time: string;
  closing_time: string;
  latitude?: number | null;
  longitude?: number | null;
  whatsapp_number?: string;
  holiday_schedule?: string[];
  is_closed_for_holiday?: boolean;
  pickup_enabled?: boolean;
  service_areas?: string[];
  shipping_policy?: string;
  return_policy?: string;
  logo_url: string;
  cover_banner_url: string;
  gallery_images: StoreGalleryImageItem[];
  gallery_count: number;
  is_verified: boolean;
  verified: boolean;
  is_approved: boolean;
  status: string;
  contact_email?: string;
  notification_email?: string;
  contact_phone?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SellerWithdrawalMetrics {
  total_revenue: number;
  total_commission: number;
  net_earnings: number;
  available_balance: number;
  withdrawable_balance: number;
  pending_payment: number;
  vat_estimate: number;
  currency: string;
}

export interface SellerWithdrawalItem {
  id: string;
  request_number: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED' | string;
  remarks?: string;
  admin_note?: string;
  created_at: string;
}

export interface SellerBankDetails {
  bank_name: string;
  bank_account_name: string;
  bank_account_number: string;
  bank_branch: string;
  pan_vat_number: string;
}

export interface SellerWithdrawalsResponse {
  success: boolean;
  metrics: SellerWithdrawalMetrics;
  bank: SellerBankDetails;
  withdrawals: SellerWithdrawalItem[];
  settlements: Array<{
    id: string;
    settlement_number: string;
    gross_amount: number;
    platform_commission: number;
    net_payout: number;
    status: string;
    bank_reference?: string;
    paid_at?: string | null;
    created_at: string;
  }>;
}

export interface SellerCustomerItem {
  customer_id: string;
  full_name: string;
  email: string;
  phone: string;
  delivery_address: string;
  registration_date?: string | null;
  order_count: number;
  is_repeat_customer: boolean;
  total_spent: number;
  last_order_at?: string | null;
  orders: Array<{
    fulfillment_id?: string;
    order_id?: string;
    sub_order_number: string;
    order_number: string;
    status: string;
    total: number;
    created_at: string | null;
  }>;
  complaints: Array<{
    id: string;
    rating: number;
    title: string;
    comment: string;
    product_name: string;
    created_at: string | null;
  }>;
}

export interface SellerCouponItem {
  id: string;
  code: string;
  discount_type: 'PERCENTAGE' | 'FIXED' | string;
  discount_value: number;
  min_order_amount: number;
  usage_limit: number;
  used_count: number;
  is_active: boolean;
  valid_from?: string | null;
  valid_until?: string | null;
}

export interface SellerCampaignRequestItem {
  id: string;
  request_type: 'DISCOUNT_OFFER' | 'FESTIVAL_OFFER' | 'FEATURED_PRODUCT' | 'PROMO_BANNER' | string;
  title: string;
  description: string;
  product_id?: string | null;
  product_name?: string | null;
  discount_percentage?: number | null;
  banner_image_url?: string;
  status: string;
  created_at: string;
}

export interface SellerMarketingResponse {
  success: boolean;
  coupons: SellerCouponItem[];
  campaigns: SellerCampaignRequestItem[];
  best_selling: Array<{
    product_id: string;
    name: string;
    image_url?: string | null;
    units_sold: number;
    revenue: number;
  }>;
}


