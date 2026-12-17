import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  Truck,
  User,
  X,
} from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { translateOrderStatus } from '../../i18n';
import { Language, SellerFulfillmentItem } from '../../types';
import { formatNepalPhoneDisplay, resolveMediaUrl } from '../../utils';

interface SellerOrderDetailModalProps {
  fulfillment: SellerFulfillmentItem;
  vendorName: string;
  language: Language;
  formatPrice: (n: number) => string;
  onClose: () => void;
  onPrintInvoice?: () => void;
}

export default function SellerOrderDetailModal({
  fulfillment,
  vendorName,
  language,
  formatPrice,
  onClose,
  onPrintInvoice,
}: SellerOrderDetailModalProps) {
  const [detail, setDetail] = useState<SellerFulfillmentItem>(fulfillment);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    sellerService
      .getSellerOrderDetail(fulfillment.fulfillment_id)
      .then((res) => {
        if (!active) return;
        if (res?.order) {
          setDetail(res.order);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not fetch complete order details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fulfillment.fulfillment_id]);

  const snap = (detail as any).shipping_address_snapshot || {};
  const addressParts = [
    snap.tole_street || snap.street || detail.delivery_address,
    snap.ward_number ? `Ward ${snap.ward_number}` : '',
    snap.municipality || snap.area || detail.customer_area,
    snap.district || snap.city || detail.delivery_city,
    snap.province || '',
  ].filter(Boolean);
  const formattedAddress = addressParts.join(', ') || 'Not provided';
  const timeline = Array.isArray((detail as any).timeline) ? (detail as any).timeline : [];
  const items = Array.isArray(detail.items) ? detail.items : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-xs overflow-y-auto"
      data-testid="seller-order-detail-modal"
    >
      <div className="bg-white rounded-3xl w-full max-w-3xl border border-slate-200 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-extrabold text-slate-900">
                Order #{detail.order_number}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 border border-emerald-200 text-[#059669]">
                {translateOrderStatus(detail.status as any, language)}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Store: <strong>{(detail as any).store_name || vendorName}</strong> · Placed{' '}
              {detail.created_at ? new Date(detail.created_at).toLocaleString() : 'Recently'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onPrintInvoice && (
              <button
                type="button"
                onClick={onPrintInvoice}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order details"
              className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-300/70 text-slate-600 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {loading && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#059669]" />
              <span>Loading complete order breakdown...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error} Showing cached order summary.</span>
            </div>
          )}

          {/* Customer, Delivery & Payment Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#059669]" />
                <span>Customer &amp; Delivery Address</span>
              </h4>
              <p className="font-bold text-slate-900">{detail.customer_name || 'Customer'}</p>
              <div className="space-y-1 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>{detail.customer_phone ? formatNepalPhoneDisplay(detail.customer_phone) : 'Not provided'}</span>
                  {detail.alternate_phone && (
                    <span className="text-slate-500">(Alt: {formatNepalPhoneDisplay(detail.alternate_phone)})</span>
                  )}
                </p>
                {(detail as any).customer_email && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{(detail as any).customer_email}</span>
                  </p>
                )}
                <p className="flex items-start gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                  <span>{formattedAddress}</span>
                </p>
                {detail.notes && (
                  <p className="p-2 rounded-lg bg-amber-50/80 border border-amber-200/80 text-amber-900 mt-1.5">
                    <strong>Instructions / Landmark:</strong> {detail.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#059669]" />
                <span>Payment &amp; Fulfillment Info</span>
              </h4>
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Payment Method</span>
                  <strong className="text-slate-900">{(detail.payment_method || 'COD').replace(/_/g, ' ')}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Payment Status</span>
                  <strong className="text-slate-900">{detail.payment_status || 'UNPAID'}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Option</span>
                  <strong className="text-slate-900">
                    {detail.delivery_option === 'SCHEDULED_DELIVERY' || detail.scheduled_date
                      ? 'Scheduled Delivery'
                      : 'Express Delivery'}
                  </strong>
                </div>
                {detail.scheduled_date && (
                  <div className="flex items-center gap-1.5 text-emerald-700 font-semibold pt-0.5">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {detail.scheduled_date}
                      {detail.scheduled_time_slot ? ` (${detail.scheduled_time_slot})` : ''}
                    </span>
                  </div>
                )}
                {(detail as any).tracking_number && (
                  <div className="flex justify-between pt-1">
                    <span>Tracking Ref</span>
                    <strong className="font-mono text-slate-900">{(detail as any).tracking_number}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#059669]" />
                <span>Ordered Items ({items.length})</span>
              </h4>
            </div>
            <div className="divide-y divide-slate-100">
              {items.map((item, idx) => {
                const imgSrc = item.image_url ? resolveMediaUrl(item.image_url) : '';
                const variationLabels = [
                  item.color ? `Color: ${item.color}` : '',
                  item.size ? `Size: ${item.size}` : '',
                  (item as any).weight ? `Weight: ${(item as any).weight}` : '',
                  item.variant_name && item.variant_name !== 'Standard' ? item.variant_name : '',
                ].filter(Boolean);
                return (
                  <div key={item.id || idx} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {imgSrc ? (
                          <img src={imgSrc} alt={item.product_name} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">{item.product_name}</p>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          {(item as any).sku && (
                            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">SKU: {(item as any).sku}</span>
                          )}
                          {variationLabels.map((lbl, vIdx) => (
                            <span key={vIdx} className="bg-emerald-50 text-[#059669] px-1.5 py-0.5 rounded font-semibold">
                              {lbl}
                            </span>
                          ))}
                          <span>Qty: {item.quantity} × {formatPrice(Number(item.unit_price || (item as any).price || 0))}</span>
                        </div>
                      </div>
                    </div>
                    <strong className="font-extrabold text-slate-900 tabular-nums shrink-0">
                      {formatPrice(Number(item.total || 0))}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Summary & Status Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
              <h4 className="font-extrabold uppercase tracking-wider text-slate-500">Order Breakdown</h4>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums text-slate-900">{formatPrice(detail.subtotal || 0)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {(detail as any).delivery_fee > 0 ? formatPrice((detail as any).delivery_fee) : 'Free'}
                </span>
              </div>
              {(detail as any).tax_amount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Tax / VAT</span>
                  <span className="font-semibold tabular-nums text-slate-900">{formatPrice((detail as any).tax_amount)}</span>
                </div>
              )}
              {(detail as any).discount_amount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span className="tabular-nums">- {formatPrice((detail as any).discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                <span>Final Total</span>
                <span className="text-[#059669] tabular-nums">{formatPrice(detail.total_amount || detail.subtotal || 0)}</span>
              </div>
              <div className="flex justify-between text-slate-500 pt-1">
                <span>Platform Commission ({(detail as any).commission_rate || 0}%)</span>
                <span className="tabular-nums">{formatPrice(detail.commission_amount || 0)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-800">
                <span>Your Net Payout</span>
                <span className="tabular-nums">{formatPrice(detail.net_payout || detail.subtotal || 0)}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
              <h4 className="font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#059669]" />
                <span>Status History &amp; Timestamps</span>
              </h4>
              {timeline.length === 0 ? (
                <div className="flex items-center gap-2 text-slate-500 py-2">
                  <Truck className="w-4 h-4 text-[#059669]" />
                  <span>
                    Current status: <strong>{translateOrderStatus(detail.status as any, language)}</strong>
                  </span>
                </div>
              ) : (
                <ul className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {timeline.map((step: any, sIdx: number) => (
                    <li key={step.id || sIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800">
                          {translateOrderStatus(step.new_status as any, language)}
                        </p>
                        {step.remarks && <p className="text-slate-600">{step.remarks}</p>}
                        {step.created_at && (
                          <p className="text-[10px] text-slate-400">
                            {new Date(step.created_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
