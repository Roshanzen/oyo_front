import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, RefreshCw, Truck, XCircle } from 'lucide-react';
import { useOrderTracking } from '../../hooks/useOrderTracking';
import { translateOrderStatus } from '../../i18n';
import OrderTrackingMapCard from '../../components/orders/OrderTrackingMapCard';
import OrderTrackingTimeline from '../../components/orders/OrderTrackingTimeline';
import OrderReceiptSidebar from '../../components/orders/OrderReceiptSidebar';

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const track = useOrderTracking(id);

  if (track.loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10 animate-pulse space-y-5">
        <div className="h-24 bg-slate-200 rounded-3xl dark:bg-slate-700" />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 h-[500px] bg-slate-200 rounded-3xl dark:bg-slate-700" />
          <div className="xl:col-span-4 h-[500px] bg-slate-200 rounded-3xl dark:bg-slate-700" />
        </div>
      </div>
    );
  }

  if (!track.order) {
    return (
      <div className="w-full py-24 px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">{track.t('track.notFoundTitle')}</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto dark:text-slate-400">
          {track.loadError
            ? track.loadError
            : !track.user
            ? track.language === 'ne'
              ? 'अर्डर ट्र्याक हेर्न कृपया लगइन गर्नुहोस्।'
              : 'Please sign in to access your private order tracking telemetry.'
            : track.t('track.notFoundSub')}
        </p>
        <div className="flex items-center justify-center gap-3">
          {track.loadError && (
            <button
              type="button"
              onClick={() => track.fetchOrderAndTracking(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-sm cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          )}
          {!track.user && (
            <button
              onClick={() => track.setLoginModalOpen(true)}
              className="px-6 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-sm cursor-pointer"
            >
              {track.t('header.signIn')}
            </button>
          )}
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 rounded-full bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer dark:bg-slate-700 dark:text-slate-200"
          >
            {track.t('track.returnHome')}
          </button>
        </div>
      </div>
    );
  }

  const order = track.order;
  const isDelivered = order.status === 'DELIVERED';
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate('/account?tab=orders');
              }
            }}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer dark:bg-[#111827] dark:hover:bg-slate-800 dark:text-slate-400 dark:border-slate-800"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display dark:text-slate-100">
                {track.t('track.orderPrefix', { number: order.order_number })}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isDelivered
                    ? 'bg-emerald-50 border-emerald-200 text-[#059669] dark:bg-emerald-950/60 dark:border-emerald-800/70'
                    : isCancelled
                    ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/50 dark:border-rose-800/70'
                    : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800/70'
                }`}
              >
                {translateOrderStatus(order.status, track.language)}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5 dark:text-slate-400">
              {track.t('track.placedGpsActive', {
                time: new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => track.fetchOrderAndTracking(false)}
            className="text-sm font-bold text-emerald-700 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors flex items-center gap-1.5 cursor-pointer dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400"
          >
            <RefreshCw className={`w-4 h-4 ${track.refreshing ? 'animate-spin' : ''}`} />
            <span>{track.language === 'ne' ? 'लाइभ रिफ्रेस' : 'Refresh GPS'}</span>
          </button>

          {!isDelivered && !isCancelled && !['RIDER_ASSIGNED', 'OUT_FOR_DELIVERY'].includes(order.status) && (
            <button
              onClick={() => track.setShowCancelModal(true)}
              className="text-sm font-bold text-rose-600 hover:text-rose-700 px-3.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer dark:hover:bg-rose-950/50 dark:border-rose-800/70"
            >
              {track.t('track.cancelOrder')}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {!isDelivered && !isCancelled ? (
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#065F46] via-[#047857] to-[#059669] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] text-white font-semibold mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {track.assignment
                      ? track.t('track.liveEta')
                      : track.language === 'ne'
                      ? 'राइडर खटाइने प्रतीक्षामा'
                      : 'Awaiting Store Packing & Rider Dispatch'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums">
                  {track.etaDisplay} · {track.remainingDistanceKm.toFixed(2)}{' '}
                  {track.language === 'ne' ? 'कि.मि.' : 'km'}
                </h2>
                <p className="text-sm text-emerald-100 mt-1">
                  {track.assignment?.agent
                    ? `${track.assignment.agent.full_name} (${track.assignment.agent.vehicle_number}) → `
                    : `${track.t('track.agentMovingTo')} `}
                  <strong className="text-white">
                    {track.targetSavedAddress?.title} ({track.targetSavedAddress?.area})
                  </strong>
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                <Truck className="w-7 h-7 text-white" />
              </div>
            </div>
          ) : isDelivered ? (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-emerald-200 shadow-2xs text-slate-900 dark:bg-[#111827] dark:text-slate-100 dark:border-emerald-800/70">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[11px] font-semibold mb-2 dark:bg-emerald-950/60 dark:border-emerald-800/70">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                <span>{track.t('track.completed')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {track.t('track.deliveredToTitle', { title: track.targetSavedAddress?.title || 'Saved Address' })}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 dark:text-slate-400">
                {track.t('track.deliveredSub', {
                  street: track.targetSavedAddress?.street || '',
                  area: track.targetSavedAddress?.area || '',
                })}
              </p>
            </div>
          ) : (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-rose-200 shadow-2xs text-slate-900 dark:bg-[#111827] dark:text-slate-100 dark:border-rose-800/70">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-[11px] font-semibold mb-2 dark:bg-rose-950/50 dark:border-rose-800/70">
                Cancelled
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {track.t('track.cancelledTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 dark:text-slate-400">{track.t('track.cancelledSub')}</p>
            </div>
          )}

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
            language={track.language}
            t={track.t}
            onToggleFollowRider={() => track.setFollowRider((v) => !v)}
            onFitFullRoute={() => {
              track.setFollowRider(false);
              track.setFitTrigger((c) => c + 1);
            }}
            onSelectMarkerInfo={track.setActiveMarkerInfo}
            onRouteMetricsComputed={track.handleRouteMetricsComputed}
          />

          <OrderTrackingTimeline
            steps={order.tracking_updates || []}
            assignment={track.assignment}
            isCancelled={isCancelled}
            t={track.t}
            order={order}
          />
        </div>

        <OrderReceiptSidebar
          order={order}
          addresses={track.addresses}
          selectedSavedAddressId={track.selectedSavedAddressId}
          targetSavedAddress={track.targetSavedAddress}
          riderPosition={track.riderPosition}
          hubCoords={track.hubInfo.coords}
          currentCoordinates={track.currentCoordinates}
          t={track.t}
          formatPrice={track.formatPrice}
          onSelectAddress={(addrId) => {
            track.setSelectedSavedAddressId(addrId);
            track.setActiveMarkerInfo('destination');
          }}
        />
      </div>

      {track.showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => track.setShowCancelModal(false)} className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs" />
          <div className="relative bg-white border border-slate-200/80 rounded-2xl p-6 max-w-md w-full z-10 shadow-xl space-y-4 dark:bg-[#111827] dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto dark:bg-rose-950/50">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{track.t('track.cancelModalTitle')}</h3>
              <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">
                {track.t('track.cancelModalSub', { number: order.order_number })}
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => track.setShowCancelModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm cursor-pointer dark:text-slate-200 dark:border-slate-800"
              >
                {track.t('track.keepOrder')}
              </button>
              <button
                onClick={track.handleCancelOrder}
                disabled={track.cancelling}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm cursor-pointer"
              >
                {track.cancelling ? track.t('track.cancelling') : track.t('track.yesCancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
