import { SellerCustomerItem } from '../types';

export interface NormalizedSellerCustomersPayload {
  customers: SellerCustomerItem[];
  repeatCount: number;
  totalCount: number;
}

export function normalizeSellerCustomer(
  rawInput: unknown,
  fallbackComplaints: Array<Record<string, unknown>> = [],
  index = 0
): SellerCustomerItem {
  const raw = rawInput && typeof rawInput === 'object' ? (rawInput as Record<string, unknown>) : {};
  const customerId = String(raw.customer_id ?? raw.id ?? `customer-${index}`);
  const fullName = String(raw.full_name ?? raw.name ?? '').trim() || 'Customer';
  const email = String(raw.email ?? '').trim();
  const phone = String(raw.phone ?? '').trim();
  const deliveryAddress = String(raw.delivery_address ?? raw.address ?? '').trim();
  const registrationDate = raw.registration_date
    ? String(raw.registration_date)
    : raw.date_joined
    ? String(raw.date_joined)
    : null;

  const rawOrders = Array.isArray(raw.orders)
    ? raw.orders
    : Array.isArray(raw.recent_orders)
    ? raw.recent_orders
    : [];

  const orders = rawOrders
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, oIdx) => ({
      fulfillment_id: item.fulfillment_id ? String(item.fulfillment_id) : undefined,
      order_id: item.order_id ? String(item.order_id) : undefined,
      sub_order_number: String(item.sub_order_number ?? item.order_number ?? `order-${oIdx}`),
      order_number: String(item.order_number ?? item.sub_order_number ?? `ORD-${oIdx + 1}`),
      status: String(item.status ?? 'PENDING'),
      total: Number(item.total ?? item.amount ?? 0) || 0,
      created_at: item.created_at ? String(item.created_at) : null,
    }));

  const rawComplaints = Array.isArray(raw.complaints)
    ? raw.complaints
    : fallbackComplaints.filter((cp) => {
        if (!cp || typeof cp !== 'object') return false;
        const cpCustId = cp.customer_id ? String(cp.customer_id) : '';
        return cpCustId && cpCustId === customerId;
      });

  const complaints = rawComplaints
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, cIdx) => ({
      id: String(item.id ?? `complaint-${cIdx}`),
      rating: Number(item.rating ?? 0) || 0,
      title: String(item.title ?? ''),
      comment: String(item.comment ?? ''),
      product_name: String(item.product_name ?? 'Product'),
      created_at: item.created_at ? String(item.created_at) : null,
    }));

  const orderCount = Number(raw.order_count ?? raw.orders_count ?? orders.length) || 0;
  const isRepeat = Boolean(raw.is_repeat_customer ?? raw.is_repeat ?? orderCount > 1);
  const totalSpent = Number(raw.total_spent ?? 0) || 0;

  return {
    customer_id: customerId,
    full_name: fullName,
    email,
    phone,
    delivery_address: deliveryAddress,
    registration_date: registrationDate,
    order_count: orderCount,
    is_repeat_customer: isRepeat,
    total_spent: totalSpent,
    last_order_at: raw.last_order_at ? String(raw.last_order_at) : null,
    orders,
    complaints,
  };
}

export function normalizeSellerCustomersResponse(res: unknown): NormalizedSellerCustomersPayload {
  const obj = res && typeof res === 'object' ? (res as Record<string, unknown>) : {};
  const rawList = Array.isArray(obj.customers) ? obj.customers : [];
  const topComplaints = Array.isArray(obj.complaints)
    ? obj.complaints.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    : [];

  const customers = rawList
    .filter((item) => item !== null && item !== undefined && typeof item === 'object')
    .map((item, idx) => normalizeSellerCustomer(item, topComplaints, idx));

  const computedRepeat = customers.filter((c) => c.is_repeat_customer).length;
  const repeatCount = Number.isFinite(Number(obj.repeat_count)) ? Number(obj.repeat_count) : computedRepeat;
  const totalCount = Number.isFinite(Number(obj.count)) ? Number(obj.count) : customers.length;

  return {
    customers,
    repeatCount,
    totalCount,
  };
}
