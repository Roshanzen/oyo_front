import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Navigation,
  RefreshCw,
  ExternalLink,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Truck,
  CheckCircle2,
  Package,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOrderTracking } from '../../hooks/useOrderTracking';
import { translateOrderStatus } from '../../i18n';
import { Language, SellerFulfillmentItem } from '../../types';
import { formatNepalPhoneDisplay, getTelHref, getWhatsAppHref } from '../../utils';
import { normalizeOrderStatus } from '../../utils/orderMilestones';
import OrderTrackingMapCard from '../orders/OrderTrackingMapCard';
import OrderTrackingTimeline from '../orders/OrderTrackingTimeline';

interface SellerOrderTrackingModalProps {
  fulfillment: SellerFulfillmentItem | null;
  vendorName: string;
  language: Language;
  formatPrice: (n: number) => string;
  onClose: () => void;
  onUpdateStatus?: (
    fulfillmentId: string | number,
    nextStatus: 'CONFIRMED_BY_VENDOR' | 'PACKED_BY_VENDOR' | 'READY_FOR_RIDER_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'REJECTED'
  ) => Promise<void> | void;
  updatingOrderId?: string | number | null;
}

export default function SellerOrderTrackingModal({
  fulfillment,
  vendorName,
  language,
  formatPrice,
  onClose,
  onUpdateStatus,
  updatingOrderId,
}: SellerOrderTrackingModalProps) {
  const navigate = useNavigate();

  // Prefer order_id, fallback to fulfillment_id
  const targetId = fulfillment ? String(fulfillment.order_id || fulfillment.fulfillment_id) : undefined;
  const track = useOrderTracking(targetId);
  const [optimisticStatus, setOptimisticStatus] = useState<string | null>(null);
  const [actionTimestamps, setActionTimestamps] = useState<Record<number, string>>({});

  useEffect(() => {
    setOptimisticStatus(null);
    setActionTimestamps({});
  }, [fulfillment?.fulfillment_id]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!fulfillment) return null;

  const matchedVendorGroup = track.order?.items_by_vendor?.find(
    (vg) => String(vg.fulfillment_id || '') === String(fulfillment.fulfillment_id)
  );
  const fetchedStatus = matchedVendorGroup?.fulfillment_status || track.order?.status;

  const isStatusCancelled = (st?: string | null) => {
    const s = String(st || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
    return s === 'CANCELLED' || s === 'REJECTED';
  };

  let currentStatus = fulfillment.status;
  if (isStatusCancelled(optimisticStatus) || isStatusCancelled(fetchedStatus) || isStatusCancelled(fulfillment.status)) {
    currentStatus =
      (isStatusCancelled(fetchedStatus) ? fetchedStatus : undefined) ||
      (isStatusCancelled(optimisticStatus) ? optimisticStatus : undefined) ||
      fulfillment.status;
  } else {
    const candidates = [optimisticStatus, fetchedStatus, fulfillment.status].filter(Boolean) as string[];
    currentStatus = candidates.reduce<string>(
      (best, cand) => (normalizeOrderStatus(cand) > normalizeOrderStatus(best) ? cand : best),
      fulfillment.status
    );
  }

  const isDelivered = normalizeOrderStatus(currentStatus) === 5;
  const isCancelled = isStatusCancelled(currentStatus);

  const handleOpenFullPage = () => {
    onClose();
    navigate(`/orders/${targetId}`);
  };

  const handleTransition = async (nextStatus: any) => {
    const nextIdx = normalizeOrderStatus(nextStatus);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setOptimisticStatus(String(nextStatus));
    setActionTimestamps((prev) => {
      const updated = { ...prev };
      for (let i = 0; i <= nextIdx; i += 1) {
        if (!updated[i]) updated[i] = nowTime;
      }
      return updated;
    });

    if (onUpdateStatus) {
      try {
        await onUpdateStatus(fulfillment.fulfillment_id, nextStatus);
        await track.fetchOrderAndTracking(false);
      } catch (err) {
        setOptimisticStatus(null);
        throw err;
      }
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs cursor-pointer"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-5xl bg-white border border-slate-200/80 rounded-3xl shadow-2xl z-10 my-4 max-h-[92vh] flex flex-col overflow-hidden text-slate-900 font-sans antialiased"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-[#F8FAFC] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#059669] flex items-center justify-center shrink-0">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                    {language === 'ne' ? 'लाइभ अर्डर डिस्प्याच र जीपीएस' : 'Live Order Tracking & GPS'}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 font-semibold tabular-nums">
                    {fulfillment.order_number}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200">
                    {translateOrderStatus(currentStatus, language)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {vendorName} · {language === 'ne' ? 'वास्तविक समय राइडर टेलिमेट्री' : 'Real-time rider telemetry'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => track.fetchOrderAndTracking(false)}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#059669] text-xs font-semibold border border-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Refresh GPS Telemetry"
              >
                <RefreshCw className={`w-4 h-4 ${track.refreshing ? 'animate-spin text-[#059669]' : ''}`} />
                <span className="hidden sm:inline">{language === 'ne' ? 'रिफ्रेस' : 'Refresh GPS'}</span>
              </button>

              <button
                type="button"
                onClick={handleOpenFullPage}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                title="Open Dedicated Tracking Page"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">{language === 'ne' ? 'पूरा पृष्ठ' : 'Full Page'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white">
            {/* ETA / Dispatch Progress Banner */}
            {!isDelivered && !isCancelled ? (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {track.assignment
                        ? language === 'ne' ? 'राइडर बाटोमा छ' : 'Rider En Route'
                        : language === 'ne' ? 'पसलबाट प्याकिङ र डिस्प्याच बाँकी' : 'Awaiting Store Packing & Rider Pickup'}
                    </span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                    {track.etaDisplay} · {track.remainingDistanceKm.toFixed(2)} {language === 'ne' ? 'कि.मि.' : 'km'}
                  </h4>
                  <p className="text-xs text-[#047857]">
                    {track.assignment?.agent ? (
                      <>
                        <strong>{track.assignment.agent.full_name}</strong> ({track.assignment.agent.vehicle_number}) →{' '}
                        {fulfillment.customer_name} ({fulfillment.customer_area})
                      </>
                    ) : (
                      <>Destination: <strong>{fulfillment.customer_area || 'Delivery Point'}</strong>{fulfillment.delivery_address && fulfillment.delivery_address !== fulfillment.customer_area ? ` (${fulfillment.delivery_address})` : ''}</>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {onUpdateStatus && ['ORDER_PLACED', 'CONFIRMED_BY_VENDOR', 'CONFIRMED'].includes(currentStatus) && (
                    <button
                      disabled={updatingOrderId === fulfillment.fulfillment_id}
                      onClick={() => handleTransition('PACKED_BY_VENDOR')}
                      className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
                    >
                      <Package className="w-4 h-4" />
                      <span>{language === 'ne' ? 'सामान प्याक भयो' : 'Mark Packed'}</span>
                    </button>
                  )}
                  {onUpdateStatus && ['PACKED_BY_VENDOR', 'PACKED'].includes(currentStatus) && (
                    <button
                      disabled={updatingOrderId === fulfillment.fulfillment_id}
                      onClick={() => handleTransition('READY_FOR_RIDER_PICKUP')}
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
                    >
                      <Truck className="w-4 h-4" />
                      <span>{language === 'ne' ? 'राइडरलाई दिन तयार' : 'Ready for Rider Pickup'}</span>
                    </button>
                  )}
                  {onUpdateStatus && ['READY_FOR_RIDER_PICKUP', 'READY_FOR_DISPATCH'].includes(currentStatus) && (
                    <button
                      disabled={updatingOrderId === fulfillment.fulfillment_id}
                      onClick={() => handleTransition('OUT_FOR_DELIVERY')}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
                    >
                      <Truck className="w-4 h-4" />
                      <span>{language === 'ne' ? 'डेलिभरीमा हिँड्यो' : 'Out for Delivery'}</span>
                    </button>
                  )}
                  {onUpdateStatus && ['OUT_FOR_DELIVERY', 'SHIPPED'].includes(currentStatus) && (
                    <button
                      disabled={updatingOrderId === fulfillment.fulfillment_id}
                      onClick={() => handleTransition('DELIVERED')}
                      className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{language === 'ne' ? 'डेलिभर भयो' : 'Mark Delivered'}</span>
                    </button>
                  )}
                  <div className="w-11 h-11 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-[#059669]">
                    <Truck className="w-5 h-5" />
                  </div>
                </div>
              </div>
            ) : isDelivered ? (
              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#059669] flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{language === 'ne' ? 'अर्डर ग्राहकलाई डेलिभर भयो' : 'Order Delivered Successfully'}</h4>
                  <p className="text-xs text-[#047857]">{fulfillment.delivery_address || fulfillment.customer_area}</p>
                </div>
              </div>
            ) : (
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{language === 'ne' ? 'अर्डर रद्द गरियो' : 'Order Cancelled'}</h4>
                  <p className="text-xs text-rose-600">{fulfillment.notes || 'Order was cancelled'}</p>
                </div>
              </div>
            )}

            {/* Split Grid: Interactive Map + Telemetry Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Live OpenStreetMap */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-white">
                  <OrderTrackingMapCard
                    mapsQuotaError={track.mapsQuotaError}
                    isDelivered={isDelivered}
                    isCancelled={isCancelled}
                    assignment={track.assignment}
                    hubInfo={track.hubInfo}
                    destinationCoords={track.destinationCoords}
                    targetSavedAddress={track.targetSavedAddress}
                    riderPosition={track.riderPosition}
                    riderBearing={track.riderBearing}
                    totalRouteKm={track.totalRouteKm}
                    remainingDistanceKm={track.remainingDistanceKm}
                    speedKmh={track.speedKmh}
                    etaDisplay={track.etaDisplay}
                    followRider={track.followRider}
                    fitTrigger={track.fitTrigger}
                    activeMarkerInfo={track.activeMarkerInfo}
                    language={language}
                    t={track.t}
                    onToggleFollowRider={() => track.setFollowRider((v) => !v)}
                    onFitFullRoute={() => {
                      track.setFollowRider(false);
                      track.setFitTrigger((c) => c + 1);
                    }}
                    onSelectMarkerInfo={track.setActiveMarkerInfo}
                    onRouteMetricsComputed={track.handleRouteMetricsComputed}
                  />
                </div>
              </div>

              {/* Right Column: Customer Info, Items & Timeline */}
              <div className="lg:col-span-5 space-y-4">
                {/* Customer & Destination Card */}
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                  <h5 className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{language === 'ne' ? 'ग्राहक तथा डेलिभरी ठेगाना' : 'Delivery Destination'}</span>
                  </h5>
                  <div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="font-bold text-sm text-slate-900">{fulfillment.customer_name}</p>
                      {fulfillment.customer_phone && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {getTelHref(fulfillment.customer_phone) && (
                            <a
                              href={getTelHref(fulfillment.customer_phone)!}
                              className="px-2.5 py-1 rounded-full bg-white text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1 hover:border-emerald-300 hover:text-[#059669] transition-colors tabular-nums"
                            >
                              <Phone className="w-3 h-3 text-[#059669]" />
                              <span>{formatNepalPhoneDisplay(fulfillment.customer_phone) || fulfillment.customer_phone}</span>
                            </a>
                          )}
                          {getWhatsAppHref(
                            fulfillment.customer_phone,
                            `Namaste ${fulfillment.customer_name || ''}! Regarding your OyoPasal order ${fulfillment.order_number}.`
                          ) && (
                            <a
                              href={
                                getWhatsAppHref(
                                  fulfillment.customer_phone,
                                  `Namaste ${fulfillment.customer_name || ''}! Regarding your OyoPasal order ${fulfillment.order_number}.`
                                )!
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200 text-xs font-semibold flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {fulfillment.delivery_address ? `${fulfillment.delivery_address}, ` : ''}
                      {fulfillment.customer_area}
                      {fulfillment.delivery_city ? `, ${fulfillment.delivery_city}` : ''}
                    </p>
                    {fulfillment.notes && (
                      <p className="text-xs text-amber-800 mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                        <strong>Note:</strong> {fulfillment.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Items & Payout Card */}
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-semibold text-slate-600">
                      {language === 'ne' ? 'सामान सूची' : 'Items to Dispatch'} ({fulfillment.items_count ?? (fulfillment.items || []).length ?? 0})
                    </span>
                    <span className="text-xs font-bold text-[#059669] tabular-nums">
                      Net Payout: {formatPrice(fulfillment.net_payout)}
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {(fulfillment.items || []).map((it, idx) => (
                      <div key={it.id || idx} className="flex items-center justify-between text-xs">
                        <span className="text-slate-800">
                          <strong className="tabular-nums">{it.quantity}x</strong> {it.product_name}{' '}
                          <span className="text-slate-500">({it.unit})</span>
                        </span>
                        <span className="text-slate-700 font-semibold tabular-nums">{formatPrice(it.total ?? it.total_price ?? (it.unit_price * it.quantity))}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tracking Milestones Timeline */}
                <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4">
                  <OrderTrackingTimeline
                    steps={matchedVendorGroup?.tracking_updates || track.order?.tracking_updates || []}
                    assignment={track.assignment}
                    isCancelled={isCancelled}
                    t={track.t}
                    order={track.order}
                    status={currentStatus}
                    fulfillmentId={fulfillment.fulfillment_id}
                    createdAt={track.order?.created_at || fulfillment.created_at}
                    statusTimestamps={actionTimestamps}
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
