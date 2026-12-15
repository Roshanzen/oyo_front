import React from 'react';
import { Printer, X, Store, Calendar, Phone, MapPin } from 'lucide-react';
import { SellerFulfillmentItem } from '../../types';
import { resolveMediaUrl } from '../../utils';

interface SellerOrderInvoiceModalProps {
  fulfillment: SellerFulfillmentItem | null;
  vendorName: string;
  formatPrice: (n: number) => string;
  onClose: () => void;
}

export default function SellerOrderInvoiceModal({
  fulfillment,
  vendorName,
  formatPrice,
  onClose,
}: SellerOrderInvoiceModalProps) {
  if (!fulfillment) return null;

  const items = Array.isArray(fulfillment.items) ? fulfillment.items : [];
  const createdLabel = fulfillment.created_at
    ? new Date(fulfillment.created_at).toLocaleString()
    : 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        {/* Header Toolbar (non-print feel) */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50 print:hidden">
          <h3 className="text-sm font-extrabold text-slate-900">
            Merchant Order Invoice · {fulfillment.order_number}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-6 space-y-5 text-slate-800 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-base font-extrabold text-[#059669]">
                <Store className="w-4 h-4" />
                <span>{vendorName}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">OyoPasal Hyperlocal Merchant Dispatch Invoice</p>
            </div>
            <div className="sm:text-right space-y-0.5">
              <p className="font-bold text-slate-900">Order #{fulfillment.order_number}</p>
              <p className="text-slate-500">Date: {createdLabel}</p>
              <p className="text-slate-500">
                Payment: <strong className="text-slate-800">{fulfillment.payment_method}</strong> ({fulfillment.payment_status})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer Details</p>
              <p className="font-bold text-slate-900 text-sm">{fulfillment.customer_name}</p>
              {fulfillment.customer_phone && (
                <p className="flex items-center gap-1.5 text-slate-600">
                  <Phone className="w-3 h-3 text-[#059669]" />
                  <span>{fulfillment.customer_phone}</span>
                  {fulfillment.alternate_phone && (
                    <span className="text-slate-400">/ Alt: {fulfillment.alternate_phone}</span>
                  )}
                </p>
              )}
              <p className="flex items-start gap-1.5 text-slate-600">
                <MapPin className="w-3 h-3 text-[#059669] shrink-0 mt-0.5" />
                <span>{fulfillment.delivery_address || fulfillment.customer_area}</span>
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Delivery Window</p>
              <p className="font-bold text-slate-900">
                {fulfillment.delivery_option === 'SCHEDULED_DELIVERY'
                  ? 'Scheduled Delivery'
                  : 'Express Hyperlocal Delivery'}
              </p>
              {fulfillment.scheduled_date && (
                <p className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <Calendar className="w-3 h-3 text-[#059669]" />
                  <span>
                    {fulfillment.scheduled_date} {fulfillment.scheduled_time_slot ? `· ${fulfillment.scheduled_time_slot}` : ''}
                  </span>
                </p>
              )}
              {fulfillment.notes && <p className="text-slate-600 italic">Note: {fulfillment.notes}</p>}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const thumb = resolveMediaUrl(item.image_url || item.image || '');
                  const lineTotal = item.total_price ?? item.total ?? item.unit_price * item.quantity;
                  return (
                    <tr key={item.id ?? idx}>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={item.product_name}
                              className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : null}
                          <div>
                            <p className="font-semibold text-slate-900">{item.product_name}</p>
                            {(item.variant_name || item.unit) && (
                              <p className="text-[11px] text-slate-500">
                                {[item.variant_name, item.unit].filter(Boolean).join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center tabular-nums font-semibold">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{formatPrice(item.unit_price)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900">
                        {formatPrice(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-1.5 pt-2 border-t border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Order Subtotal</span>
                <span className="font-semibold tabular-nums">{formatPrice(fulfillment.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Commission</span>
                <span className="tabular-nums">-{formatPrice(fulfillment.commission_amount)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#059669] pt-1.5 border-t border-slate-200">
                <span>Merchant Net Payout</span>
                <span className="tabular-nums">{formatPrice(fulfillment.net_payout)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
