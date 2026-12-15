import React, { useEffect, useState } from 'react';
import { Calendar, Loader2, MapPin, Phone, ShoppingBag, Store, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { resolveMediaUrl } from '../../utils';

interface AdminOrderDetailModalProps {
  orderId: string | null;
  onClose: () => void;
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onUpdated?: () => void;
}

const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'READY_FOR_DISPATCH',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export default function AdminOrderDetailModal({
  orderId,
  onClose,
  formatPrice,
  showToast,
  onUpdated,
}: AdminOrderDetailModalProps) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    setLoading(true);
    adminService
      .getAdminOrderDetail(orderId)
      .then((res) => setOrder(res.order))
      .catch((err) => showToast(err?.message || 'Failed to load order details', 'error'))
      .finally(() => setLoading(false));
  }, [orderId, showToast]);

  if (!orderId) return null;

  const handleStatusChange = async (nextStatus: string) => {
    setUpdating(true);
    try {
      const res = await adminService.updateAdminOrderStatus(orderId, { status: nextStatus });
      setOrder(res.order);
      showToast(`Order status updated to ${nextStatus}`, 'success');
      onUpdated?.();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto font-sans antialiased">
      <div className="bg-white rounded-2xl w-full max-w-3xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#059669]" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Order Details {order?.order_number ? `· ${order.order_number}` : ''}
              </h3>
              <p className="text-xs text-slate-500">Full itemized fulfillment, payment &amp; delivery inspection</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[78vh] overflow-y-auto space-y-5 text-xs text-slate-700">
          {loading || !order ? (
            <div className="py-12 flex items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#059669]" />
              <span>Loading order dossier...</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-slate-500">Customer &amp; Shipping</p>
                  <p className="text-sm font-bold text-slate-900">{order.customer?.full_name}</p>
                  <p className="text-slate-600">{order.customer?.email}</p>
                  <p className="flex items-center gap-1.5 text-slate-700 font-medium">
                    <Phone className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{order.delivery_phone || order.customer?.phone || 'N/A'}</span>
                    {order.alternate_phone && <span className="text-slate-500">/ Alt: {order.alternate_phone}</span>}
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>
                      {[order.shipping_address?.street, order.shipping_address?.area, order.shipping_address?.city]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Order Status</span>
                    <select
                      disabled={updating}
                      value={order.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#059669]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Payment</span>
                    <span className="font-bold text-slate-900">
                      {order.payment_method} ({order.payment_status})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Delivery Mode</span>
                    <span className="font-semibold text-slate-800">{order.delivery_option}</span>
                  </div>
                  {order.scheduled_date && (
                    <p className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {order.scheduled_date} {order.scheduled_time_slot ? `· ${order.scheduled_time_slot}` : ''}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {(order.suborders || []).map((sub: any) => (
                <div key={sub.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <Store className="w-3.5 h-3.5 text-[#059669]" />
                      <span>{sub.store_name || sub.vendor_name}</span>
                      <span className="font-mono text-[11px] text-slate-500">({sub.sub_order_number})</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold">
                      {sub.status} · Comm {sub.commission_rate}% ({formatPrice(sub.commission_amount)})
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {(sub.items || []).map((it: any) => {
                      const img = resolveMediaUrl(it.image_url || '');
                      return (
                        <div key={it.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {img && <img src={img} alt={it.product_name} className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0" />}
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">{it.product_name}</p>
                              <p className="text-[11px] text-slate-500">
                                SKU: {it.variant_sku} · Qty {it.quantity} × {formatPrice(it.unit_price)}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-slate-900 font-mono tabular-nums">
                            {formatPrice(it.total_price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex justify-end">
                <div className="w-full sm:w-64 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums font-semibold">{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums">{formatPrice(order.delivery_fee)}</span>
                  </div>
                  {order.discount_total > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">-{formatPrice(order.discount_total)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Grand Total</span>
                    <span className="font-mono tabular-nums text-[#059669]">{formatPrice(order.grand_total)}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
