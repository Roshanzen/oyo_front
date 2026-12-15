import React, { useState } from 'react';
import { Eye, Search, ShoppingBag } from 'lucide-react';
import { AdminRiderItem, Order } from '../../types';
import AdminOrderDetailModal from './AdminOrderDetailModal';

interface AdminOrdersDispatchTabProps {
  orders: Order[];
  riders: AdminRiderItem[];
  loading: boolean;
  search?: string;
  statusFilter?: string;
  paymentStatusFilter?: string;
  page?: number;
  totalPages?: number;
  totalCount?: number;
  onChangeSearch?: (v: string) => void;
  onChangeStatusFilter?: (v: string) => void;
  onChangePaymentStatusFilter?: (v: string) => void;
  onPageChange?: (p: number) => void;
  selectedRiderByOrder: Record<string, number | string>;
  onSelectRider: (orderId: string, riderId: number | string) => void;
  onAssignRider: (orderId: string, orderNumber: string) => void;
  formatPrice: (n: number) => string;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onRefresh?: () => void;
}

export default function AdminOrdersDispatchTab({
  orders,
  riders,
  loading,
  search = '',
  statusFilter = 'ALL',
  paymentStatusFilter = 'ALL',
  page = 1,
  totalPages = 1,
  totalCount,
  onChangeSearch,
  onChangeStatusFilter,
  onChangePaymentStatusFilter,
  onPageChange,
  selectedRiderByOrder,
  onSelectRider,
  onAssignRider,
  formatPrice,
  showToast = () => {},
  onRefresh,
}: AdminOrdersDispatchTabProps) {
  const [inspectOrderId, setInspectOrderId] = useState<string | null>(null);
  return (
    <div className="space-y-4 font-sans antialiased">
      {/* Search & Status Filters */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => onChangeSearch?.(e.target.value)}
              placeholder="Search order #, customer name/email, or store..."
              aria-label="Search orders"
              className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => onChangeStatusFilter?.(e.target.value)}
            aria-label="Filter by order status"
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          >
            <option value="ALL">All Order Statuses</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="PACKED">Packed</option>
            <option value="READY_FOR_DISPATCH">Ready for Dispatch</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <select
            value={paymentStatusFilter}
            onChange={(e) => onChangePaymentStatusFilter?.(e.target.value)}
            aria-label="Filter by payment status"
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="UNPAID">Unpaid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
        {typeof totalCount === 'number' && (
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600 tabular-nums shrink-0">
            {totalCount} order{totalCount === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          No orders match the selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => {
            const vendorNames =
              ord.vendors && ord.vendors.length > 0
                ? ord.vendors.map((v) => v.store_name || v.vendor_name).join(', ')
                : ord.items_by_vendor?.map((g) => g.vendor?.name).filter(Boolean).join(', ');
            const totalItems =
              ord.items_by_vendor?.reduce(
                (acc, grp) => acc + grp.items.reduce((sum, it) => sum + Number(it.quantity || 0), 0),
                0
              ) ?? 0;

            return (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">{ord.order_number}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[10px] font-bold uppercase tracking-wide">
                        {ord.status}
                      </span>
                      {ord.delivery_status && ord.delivery_status !== ord.status && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-semibold">
                          Delivery: {ord.delivery_status}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold tabular-nums">
                        {formatPrice(ord.total_amount)}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        ({totalItems} item{totalItems === 1 ? '' : 's'})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5">
                      {ord.customer?.full_name || ord.delivery_address?.recipient_name}
                      {ord.customer?.email ? ` (${ord.customer.email})` : ''} · {ord.delivery_address?.street},{' '}
                      {ord.delivery_address?.area} · {ord.payment_method} ({ord.payment_status})
                    </p>
                    {vendorNames && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Vendor/Store: {vendorNames} · Placed:{' '}
                        <span className="tabular-nums">
                          {ord.created_at ? new Date(ord.created_at).toLocaleString() : '—'}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <select
                    value={selectedRiderByOrder[ord.id] || riders[0]?.id || ''}
                    onChange={(e) => onSelectRider(ord.id, e.target.value)}
                    disabled={riders.length === 0}
                    className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] disabled:opacity-50"
                  >
                    {riders.length === 0 ? (
                      <option value="">No active riders</option>
                    ) : (
                      riders.map((r) => (
                        <option key={String(r.id)} value={String(r.id)}>
                          {r.fullName} ({r.vehicleNumber} · {r.availabilityStatus})
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    type="button"
                    disabled={riders.length === 0}
                    onClick={() => onAssignRider(ord.id, ord.order_number)}
                    className="h-9 px-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    Assign Rider
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectOrderId(ord.id)}
                    className="h-9 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#059669]" />
                    <span>Details</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-xs font-medium text-slate-600">
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold disabled:opacity-40 transition-colors cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold disabled:opacity-40 transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
      <AdminOrderDetailModal
        orderId={inspectOrderId}
        onClose={() => setInspectOrderId(null)}
        formatPrice={formatPrice}
        showToast={showToast}
        onUpdated={onRefresh}
      />
    </div>
  );
}
