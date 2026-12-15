export interface AdminRevenueSeriesPoint {
  day: string;
  revenue: number;
  orders: number;
}

export interface AdminOverviewKpis {
  total_gmv: number;
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  cancelled_orders?: number;
  total_users: number;
  total_customers: number;
  total_vendors?: number;
  active_vendors: number;
  approved_vendors?: number;
  pending_applications?: number;
  rejected_applications?: number;
  pending_seller_approvals: number;
  total_products?: number;
  pending_products: number;
  platform_commission: number;
  average_order_value?: number;
  gross_profit?: number;
  net_profit?: number;
  sales_growth_percentage?: number;
  total_refunds: number;
  pending_refunds: number;
  open_support_tickets: number;
  low_stock_products: number;
  delivery_agent_stats: {
    total: number;
    approved: number;
    available: number;
    busy: number;
  };
}

export interface AdminOverviewRecentOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  status: string;
  payment_method: string;
  payment_status: string;
  grand_total: number;
  created_at: string | null;
}

export interface AdminOverviewRecentApplication {
  id: string;
  application_number: string;
  business_name: string;
  full_name: string;
  email: string;
  status: string;
  created_at: string | null;
}

export interface AdminTopVendorItem {
  vendor_id: string;
  business_name: string;
  total_sales: string | number;
  orders_fulfilled: number;
  platform_commission: string | number;
}

export interface AdminOverviewResponse {
  filter: {
    from: string | null;
    to: string | null;
  };
  kpis: AdminOverviewKpis;
  top_performing_vendors?: AdminTopVendorItem[];
  revenue_series: AdminRevenueSeriesPoint[];
  recent_orders?: AdminOverviewRecentOrder[];
  recent_applications?: AdminOverviewRecentApplication[];
}

export interface AdminUserItem {
  id: number | string;
  uid: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'customer' | 'seller' | 'admin' | 'delivery_agent' | string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string | null;
}

export interface AdminSellerProfile {
  id: number | string;
  vendorId: number | string;
  userId: number | string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  panVatNumber: string | null;
  dailyOrdersEstimate: string | null;
  approvalStatus: string;
  rejectionReason: string | null;
  applicationNumber?: string | null;
  applicationStatus?: string | null;
}

export interface AdminSellerItem {
  id: string;
  db_id: number | string;
  name: string;
  business_name?: string;
  slug: string;
  owner_name?: string;
  rating: number;
  delivery_time_mins: string;
  verified: boolean;
  approval_status: 'pending' | 'approved' | 'rejected' | 'suspended' | string;
  application_status?: string;
  application_number?: string | null;
  commission_rate: number;
  is_active?: boolean;
  is_online: boolean;
  area: string;
  city: string;
  phone?: string;
  email?: string;
  created_at?: string;
  profile: AdminSellerProfile | null;
}

export interface AdminProductItem {
  id: string | number;
  externalKey: string | null;
  base_sku?: string | null;
  slug: string;
  name: string;
  brand?: string;
  origin?: string;
  description?: string;
  category: string;
  category_slug?: string;
  price: number;
  originalPrice: number;
  costPrice?: number;
  discountPercent: number;
  unit: string;
  inStock: boolean;
  stockCount: number;
  lowStockThreshold: number;
  vendorId?: string | null;
  storeId?: string | null;
  vendorName: string;
  image: string;
  gallery?: string[];
  isFeatured?: boolean;
  isBestSelling?: boolean;
  isNewArrival?: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected' | string;
  isActive: boolean;
  status?: string;
  createdAt: string | null;
}

export interface AdminCommissionRuleItem {
  id: string;
  name: string;
  rule_type: 'GLOBAL' | 'CATEGORY' | 'VENDOR' | string;
  category_id?: string | null;
  category_name?: string | null;
  vendor_id?: string | null;
  vendor_name?: string | null;
  percentage: number;
  fixed_fee: number;
  is_active: boolean;
  effective_from?: string | null;
  created_at?: string | null;
}

export interface AdminCustomerCrmItem {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  is_active: boolean;
  order_count: number;
  is_repeat_customer: boolean;
  total_spent: number;
  last_order_at?: string | null;
  complaints_count: number;
  orders: Array<{
    id: string;
    order_number: string;
    status: string;
    grand_total: number;
    created_at: string | null;
  }>;
}

export interface AdminAccountingOverviewResponse {
  success: boolean;
  kpis: Record<string, number>;
  pnl: Record<string, number>;
  balance_sheet: {
    assets: Record<string, number>;
    liabilities: Record<string, number>;
    equity: Record<string, number>;
  };
  cod_reconciliation: {
    total_cod_orders: number;
    collected: number;
    pending_collection: number;
  };
  gateway_breakdown: Array<{
    provider: string;
    label: string;
    count: number;
    settled_amount: number;
    pending_amount: number;
  }>;
  daily_cash_flow: Array<{
    date: string;
    inflow: number;
    outflow: number;
    net_flow: number;
  }>;
  financial_audit_logs: Array<{
    id: string;
    entry_type: string;
    direction: string;
    amount: number;
    reference_id: string;
    description: string;
    created_at: string | null;
  }>;
}

export interface AdminPaymentItem {
  id: number;
  order_id: number;
  order_number: string;
  order_status: string;
  customer_name: string;
  customer_email: string;
  method: string;
  provider: string;
  amount: number;
  currency: string;
  status: string;
  gateway_ref_id: string | null;
  created_at: string | null;
}

export interface AdminRefundItem {
  id: number;
  order_id: number;
  order_number: string;
  customer_name: string;
  amount: number;
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'processed' | string;
  admin_note: string | null;
  created_at: string | null;
}

export interface AdminZoneItem {
  id: number;
  name: string;
  slug: string;
  city: string;
  baseDeliveryFee: number;
  freeDeliveryThreshold: number;
  estimatedMins: number;
  radiusKm: string;
  isActive: boolean;
}

export interface AdminRiderItem {
  id: number | string;
  userId?: number | string;
  fullName: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  licenseNumber: string | null;
  verificationStatus: 'pending' | 'approved' | 'suspended' | string;
  availabilityStatus: 'offline' | 'available' | 'busy' | string;
  currentLat: string | null;
  currentLng: string | null;
  rating: string;
  totalDeliveries: number;
}

export interface AdminCouponItem {
  id: number | string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number;
  usedCount: number;
  usageLimit: number | null;
  isActive: boolean;
  starts_at?: string | null;
  expires_at?: string | null;
}

export interface AdminVendorBalance {
  vendor_id: number;
  vendor_name: string;
  commission_rate: number;
  gross_sales: number;
  commission: number;
  net_balance: number;
}

export interface AdminSettlementItem {
  id: number;
  vendorId: number;
  vendor_name: string;
  grossSales: number;
  commissionTotal: number;
  netPayout: number;
  status: string;
  payoutReference: string | null;
  paidAt: string | null;
  createdAt: string | null;
}

export interface AdminTicketMessageItem {
  id: number;
  ticketId: number;
  senderRole: string;
  message: string;
  createdAt: string | null;
}

export interface AdminTicketItem {
  id: number;
  ticketNumber: string;
  category: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | string;
  priority: string;
  orderId: number | null;
  customer_name: string;
  customer_email: string;
  createdAt: string | null;
  updatedAt: string | null;
  messages: AdminTicketMessageItem[];
}

export interface AdminAuditLogItem {
  id: number;
  actorUserId: number | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string | null;
}

export interface AdminSettingItem {
  id: number;
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  updatedAt: string | null;
}
