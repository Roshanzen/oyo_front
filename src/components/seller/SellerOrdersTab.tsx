import React, { useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Eye, MessageCircle, Navigation, Phone, Printer, RefreshCw, Search, Truck } from 'lucide-react';
import { translateOrderStatus, TranslatorFn } from '../../i18n';
import { Language, SellerFulfillmentItem } from '../../types';
import { formatNepalPhoneDisplay, getTelHref, getWhatsAppHref, resolveMediaUrl } from '../../utils';
import SellerOrderTrackingModal from './SellerOrderTrackingModal';
import SellerOrderInvoiceModal from './SellerOrderInvoiceModal';
import SellerOrderDetailModal from './SellerOrderDetailModal';

export type SellerOrderFilterType = 'all' | 'pending' | 'packed' | 'dispatched' | 'completed' | 'cancelled' | 'refunded';

interface SellerOrdersTabProps {
  vendorName: string;
  sellerOrders: SellerFulfillmentItem[];
  loadingOrders: boolean;
  ordersError: string | null;
  orderStatusFilter: SellerOrderFilterType;
  setOrderStatusFilter: (f: SellerOrderFilterType) => void;
  updatingOrderId: string | number | null;
  language: Language;
  formatPrice: (n: number) => string;
  t: TranslatorFn;
  onRefresh: () => void;
  onSwitchStore: () => void;
  onUpdateStatus: (
    fulfillmentId: string | number,
    nextStatus: 'CONFIRMED_BY_VENDOR' | 'PACKED_BY_VENDOR' | 'READY_FOR_RIDER_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'REJECTED'
  ) => void;
}

export default function SellerOrdersTab({
  vendorName,
  sellerOrders = [],
  loadingOrders,
  ordersError,
  orderStatusFilter,
  setOrderStatusFilter,
  updatingOrderId,
  language,
  formatPrice,
  t,
  onRefresh,
  onSwitchStore,
  onUpdateStatus,
}: SellerOrdersTabProps) {
  const [trackingFulfillment, setTrackingFulfillment] = useState<SellerFulfillmentItem | null>(null);
  const [invoiceFulfillment, setInvoiceFulfillment] = useState<SellerFulfillmentItem | null>(null);
  const [detailFulfillment, setDetailFulfillment] = useState<SellerFulfillmentItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const safeOrders = Array.isArray(sellerOrders) ? sellerOrders : [];

  const urlOrderId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('order_id') : null;

  React.useEffect(() => {
    if (urlOrderId && orderStatusFilter !== 'all') {
      setOrderStatusFilter('all');
    }
  }, [urlOrderId]);

  const filterOptions: { id: SellerOrderFilterType; label: string }[] = [
    { id: 'all', label: language === 'ne' ? `सबै (${safeOrders.length})` : `All Orders (${safeOrders.length})` },
    {
      id: 'pending',
      label:
        language === 'ne'
          ? `नयाँ / बाँकी (${safeOrders.filter((o) => ['ORDER_PLACED', 'CONFIRMED_BY_VENDOR', 'CONFIRMED', 'PENDING', 'PROCESSING'].includes(o.status)).length})`
          : `Pending / Processing (${safeOrders.filter((o) => ['ORDER_PLACED', 'CONFIRMED_BY_VENDOR', 'CONFIRMED', 'PENDING', 'PROCESSING'].includes(o.status)).length})`,
    },
    {
      id: 'packed',
      label:
        language === 'ne'
          ? `प्याक तयार (${safeOrders.filter((o) => ['PACKED_BY_VENDOR', 'PACKED', 'READY_FOR_RIDER_PICKUP', 'READY_FOR_DISPATCH'].includes(o.status)).length})`
          : `Packed & Ready (${safeOrders.filter((o) => ['PACKED_BY_VENDOR', 'PACKED', 'READY_FOR_RIDER_PICKUP', 'READY_FOR_DISPATCH'].includes(o.status)).length})`,
    },
    {
      id: 'dispatched',
      label:
        language === 'ne'
          ? `डेलिभरीमा (${safeOrders.filter((o) => ['RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'SHIPPED'].includes(o.status)).length})`
          : `Out for Delivery (${safeOrders.filter((o) => ['RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'SHIPPED'].includes(o.status)).length})`,
    },
    {
      id: 'completed',
      label: `Completed (${safeOrders.filter((o) => o.status === 'DELIVERED').length})`,
    },
    {
      id: 'cancelled',
      label: `Cancelled (${safeOrders.filter((o) => ['CANCELLED', 'REJECTED'].includes(o.status)).length})`,
    },
    {
      id: 'refunded',
      label: `Refunded (${safeOrders.filter((o) => o.status === 'REFUNDED' || o.payment_status === 'REFUNDED').length})`,
    },
  ];

  const filteredOrders = safeOrders.filter((ord) => {
    if (orderStatusFilter === 'pending') {
      return ['ORDER_PLACED', 'CONFIRMED_BY_VENDOR', 'CONFIRMED', 'PENDING', 'PROCESSING'].includes(ord.status);
    }
    if (orderStatusFilter === 'packed') {
      return ['PACKED_BY_VENDOR', 'PACKED', 'READY_FOR_RIDER_PICKUP', 'READY_FOR_DISPATCH'].includes(ord.status);
    }
    if (orderStatusFilter === 'dispatched') {
      return ['RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'SHIPPED'].includes(ord.status);
    }
    if (orderStatusFilter === 'completed') {
      return ord.status === 'DELIVERED';
    }
    if (orderStatusFilter === 'cancelled') {
      return ['CANCELLED', 'REJECTED'].includes(ord.status);
    }
    if (orderStatusFilter === 'refunded') {
      return ord.status === 'REFUNDED' || ord.payment_status === 'REFUNDED';
    }
    return true;
  }).filter((ord) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      String(ord.order_number || '').toLowerCase().includes(q) ||
      String(ord.customer_name || '').toLowerCase().includes(q) ||
      String(ord.customer_phone || '').toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-5 font-sans antialiased">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Truck className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2 flex-wrap">
              <span>{t('seller.liveDispatchTitle')}</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200 font-semibold">
                {vendorName}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t('seller.liveDispatchSub')}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search order # or buyer..."
              className="h-9 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="h-9 px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loadingOrders ? 'animate-spin text-[#059669]' : ''}`} />
            <span>{language === 'ne' ? 'अर्डर रिफ्रेस' : 'Refresh Queue'}</span>
          </button>
        </div>
      </div>

      {ordersError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{ordersError}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={onSwitchStore}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer"
            >
              Switch Store
            </button>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredOrders.length)} of {filteredOrders.length} orders
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-semibold"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-semibold"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {detailFulfillment && (
        <SellerOrderDetailModal
          fulfillment={detailFulfillment}
          vendorName={vendorName}
          language={language}
          formatPrice={formatPrice}
          onClose={() => setDetailFulfillment(null)}
          onPrintInvoice={() => {
            const target = detailFulfillment;
            setDetailFulfillment(null);
            setInvoiceFulfillment(target);
          }}
        />
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {filterOptions.map((flt) => (
          <button
            key={flt.id}
            type="button"
            onClick={() => setOrderStatusFilter(flt.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
              orderStatusFilter === flt.id
                ? 'bg-[#059669] text-white shadow-2xs'
                : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'
            }`}
          >
            {flt.label}
          </button>
        ))}
      </div>

      {loadingOrders && safeOrders.length === 0 ? (
        <div className="py-12 text-center text-sm font-medium text-slate-500">{t('common.loading')}</div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-12 px-4 text-center text-slate-500 border border-dashed border-slate-300 bg-[#F8FAFC] rounded-2xl space-y-2">
          <p className="text-sm font-bold text-slate-700">
            {language === 'ne'
              ? `"${vendorName}" को लागि हाल कुनै अर्डर भेटिएन।`
              : `No matching customer orders found for "${vendorName}".`}
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {language === 'ne'
              ? 'अर्डरहरू ग्राहकले जुन पसलको सामान किनेका छन् त्यही पसलमा मात्र देखिन्छन्। यदि तपाईं अर्को पसलको अर्डर हेर्न चाहनुहुन्छ भने माथि "पसल बदल्नुहोस्" थिच्नुहोस्।'
              : 'Each customer order is routed to the store whose products were purchased. If you ordered from another store (e.g. Himalayan Fresh Farms vs Patan Artisan Bakery), click "Switch Store" above.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pagedOrders.map((ord) => {
            const isTargetOrder = Boolean(
              urlOrderId && (
                ord.order_number?.toLowerCase() === urlOrderId.toLowerCase() ||
                String(ord.fulfillment_id) === urlOrderId ||
                String(ord.id) === urlOrderId
              )
            );
            return (
              <div
                key={ord.fulfillment_id}
                className={`p-4 rounded-2xl bg-[#F8FAFC] border transition-colors ${
                  isTargetOrder
                    ? 'ring-2 ring-[#059669] border-[#059669] bg-emerald-50/40'
                    : 'border-slate-200/80 hover:border-indigo-300/80'
                } flex flex-col lg:flex-row lg:items-center justify-between gap-4`}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm tabular-nums">{ord.order_number}</span>
                    {isTargetOrder && (
                      <span className="text-[11px] bg-[#059669] text-white px-2.5 py-0.5 rounded-full font-semibold">
                        {language === 'ne' ? 'चयनित अर्डर' : 'Selected Order'}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-500 tabular-nums">{new Date(ord.created_at).toLocaleString()}</span>
                    <span className="text-[11px] bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full font-semibold">
                      {translateOrderStatus(ord.status, language)}
                    </span>
                    <span className="text-[11px] bg-white border border-slate-200 text-slate-600 px-2.5 py-0.5 rounded-full font-medium">
                      {(ord.payment_method || 'COD').replace(/_/g, ' ')} · {ord.payment_status || 'UNPAID'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-800 font-semibold">
                    {Array.isArray(ord.items) && ord.items.length > 0
                      ? ord.items.map((i, idx) => {
                          const itemThumb = resolveMediaUrl(i.image_url || i.image || '');
                          return (
                            <span key={i.id || idx} className="inline-flex items-center gap-1.5 bg-white border border-slate-200/80 px-2.5 py-1 rounded-xl">
                              {itemThumb && (
                                <img
                                  src={itemThumb}
                                  alt={i.product_name}
                                  className="w-6 h-6 rounded-md object-cover border border-slate-200 shrink-0"
                                />
                              )}
                              <span className="tabular-nums">{i.quantity}x {i.product_name}</span>
                              {(i.color || i.size) && (
                                <span className="text-[11px] font-semibold text-[#059669] bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
                                  {[i.color, i.size].filter(Boolean).join(' · ')}
                                </span>
                              )}
                              <span className="text-[11px] font-normal text-slate-500">({i.unit})</span>
                            </span>
                          );
                        })
                      : 'Order items attached'}
                  </div>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span className="text-slate-900 font-semibold">{ord.customer_name}</span>
                    {(() => {
                      const telHref = getTelHref(ord.customer_phone);
                      const waHref = getWhatsAppHref(
                        ord.customer_phone,
                        `Namaste ${ord.customer_name || ''}! Regarding your OyoPasal order ${ord.order_number}.`
                      );
                      const displayPhone = formatNepalPhoneDisplay(ord.customer_phone);
                      if (!telHref && !waHref) return null;
                      return (
                        <span className="inline-flex items-center gap-1.5">
                          {telHref && (
                            <a
                              href={telHref}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-[#059669] font-semibold tabular-nums transition-colors"
                              title={`Call ${displayPhone || ord.customer_phone}`}
                            >
                              <Phone className="w-3 h-3 text-[#059669]" />
                              <span>{displayPhone || ord.customer_phone}</span>
                            </a>
                          )}
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-[#059669] font-semibold transition-colors"
                              title="Message customer on WhatsApp"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </span>
                      );
                    })()}
                    <span>
                      · {ord.delivery_address ? `${ord.delivery_address}, ` : ''}
                      {ord.customer_area}
                      {ord.delivery_city ? `, ${ord.delivery_city}` : ''}
                    </span>
                  </div>
                  {ord.notes && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1 inline-block">
                      Note: {ord.notes}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 tabular-nums">
                    <strong className="text-[#059669]">Net Payout: {formatPrice(ord.net_payout)}</strong> (Subtotal{' '}
                    {formatPrice(ord.subtotal)})
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {ord.status === 'ORDER_PLACED' && (
                    <>
                      <button
                        disabled={updatingOrderId === ord.fulfillment_id}
                        onClick={() => onUpdateStatus(ord.fulfillment_id, 'CONFIRMED_BY_VENDOR')}
                        className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        {language === 'ne' ? 'पुष्टि गर्नुहोस्' : 'Confirm Order'}
                      </button>
                      <button
                        disabled={updatingOrderId === ord.fulfillment_id}
                        onClick={() => onUpdateStatus(ord.fulfillment_id, 'REJECTED')}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        {language === 'ne' ? 'अस्वीकार' : 'Reject'}
                      </button>
                    </>
                  )}
                  {['ORDER_PLACED', 'CONFIRMED_BY_VENDOR', 'CONFIRMED'].includes(ord.status) && (
                    <button
                      disabled={updatingOrderId === ord.fulfillment_id}
                      onClick={() => onUpdateStatus(ord.fulfillment_id, 'PACKED_BY_VENDOR')}
                      className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {language === 'ne' ? 'प्याक तयार' : 'Mark Packed'}
                    </button>
                  )}
                  {['PACKED_BY_VENDOR', 'PACKED'].includes(ord.status) && (
                    <button
                      disabled={updatingOrderId === ord.fulfillment_id}
                      onClick={() => onUpdateStatus(ord.fulfillment_id, 'READY_FOR_RIDER_PICKUP')}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {language === 'ne' ? 'राइडर पिकअपको लागि तयार' : 'Ready for Rider Pickup'}
                    </button>
                  )}
                  {['READY_FOR_RIDER_PICKUP', 'READY_FOR_DISPATCH'].includes(ord.status) && (
                    <button
                      disabled={updatingOrderId === ord.fulfillment_id}
                      onClick={() => onUpdateStatus(ord.fulfillment_id, 'OUT_FOR_DELIVERY')}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {language === 'ne' ? 'डेलिभरीमा हिँड्यो' : 'Hand over to Rider / Out for Delivery'}
                    </button>
                  )}
                  {['OUT_FOR_DELIVERY', 'SHIPPED'].includes(ord.status) && (
                    <button
                      disabled={updatingOrderId === ord.fulfillment_id}
                      onClick={() => onUpdateStatus(ord.fulfillment_id, 'DELIVERED')}
                      className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {language === 'ne' ? 'डेलिभर भयो' : 'Mark Delivered'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDetailFulfillment(ord)}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    title="View Complete Order Details"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#059669]" />
                    <span>View Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvoiceFulfillment(ord)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    title="Print Order Invoice"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Invoice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackingFulfillment(ord)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#059669] border border-emerald-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    title="View Live GPS Tracking"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{language === 'ne' ? 'लाइभ ट्र्याकिङ' : 'Live Tracking'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredOrders.length)} of {filteredOrders.length} orders
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-semibold"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-semibold"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {detailFulfillment && (
        <SellerOrderDetailModal
          fulfillment={detailFulfillment}
          vendorName={vendorName}
          language={language}
          formatPrice={formatPrice}
          onClose={() => setDetailFulfillment(null)}
          onPrintInvoice={() => {
            const target = detailFulfillment;
            setDetailFulfillment(null);
            setInvoiceFulfillment(target);
          }}
        />
      )}

      {trackingFulfillment && (
        <SellerOrderTrackingModal
          fulfillment={trackingFulfillment}
          vendorName={vendorName}
          language={language}
          formatPrice={formatPrice}
          onClose={() => setTrackingFulfillment(null)}
          onUpdateStatus={onUpdateStatus}
          updatingOrderId={updatingOrderId}
        />
      )}

      {invoiceFulfillment && (
        <SellerOrderInvoiceModal
          fulfillment={invoiceFulfillment}
          vendorName={vendorName}
          formatPrice={formatPrice}
          onClose={() => setInvoiceFulfillment(null)}
        />
      )}
    </div>
  );
}
