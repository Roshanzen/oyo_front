import React from 'react';
import { Briefcase, Home, MapPin, Store, Package, CalendarDays, Phone } from 'lucide-react';
import { LatLng, resolveAddressCoords } from '../../hooks/useOrderTracking';
import { TranslatorFn } from '../../i18n';
import { Address, Order } from '../../types';
import { calculateDistanceInKm, resolveOptionalMediaUrl } from '../../utils';

interface OrderReceiptSidebarProps {
  order: Order;
  addresses: Address[];
  selectedSavedAddressId: string;
  targetSavedAddress: Address | null;
  riderPosition: LatLng | null;
  hubCoords: LatLng;
  currentCoordinates: LatLng;
  t: TranslatorFn;
  formatPrice: (n: number) => string;
  onSelectAddress: (id: string) => void;
}

export default function OrderReceiptSidebar({
  order,
  addresses,
  selectedSavedAddressId,
  targetSavedAddress,
  riderPosition,
  hubCoords,
  currentCoordinates,
  t,
  formatPrice,
  onSelectAddress,
}: OrderReceiptSidebarProps) {
  const refPos = riderPosition || hubCoords;
  const deliveryAddr = order?.delivery_address || {
    id: 'addr-order',
    title: 'Order Address',
    street: '',
    area: '',
    city: order?.delivery_address?.city || order?.delivery_address?.area || '',
    phone: '',
    recipient_name: 'Customer',
    is_default: true,
  };
  const orderAddrCoords = resolveAddressCoords(order?.delivery_address, currentCoordinates);
  const orderAddrDist = calculateDistanceInKm(refPos.lat, refPos.lng, orderAddrCoords.lat, orderAddrCoords.lng);

  return (
    <div className="xl:col-span-4 space-y-6">
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-2xs space-y-3">
        <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
          {t('track.relativeTitle')}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t('track.relativeSub')}</p>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onSelectAddress('order')}
            className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
              selectedSavedAddressId === 'order'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-500/40'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
                  Order Address ({deliveryAddr.title || 'Selected Pin'})
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                  {deliveryAddr.street || ''}{deliveryAddr.area ? `, ${deliveryAddr.area}` : ''}
                </span>
              </div>
            </div>
            <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0 ml-2">
              {orderAddrDist.toFixed(2)} km
            </span>
          </button>

          {(addresses || []).map((addr) => {
            const addrCoords = resolveAddressCoords(addr, currentCoordinates);
            const distFromRef = calculateDistanceInKm(refPos.lat, refPos.lng, addrCoords.lat, addrCoords.lng);
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => onSelectAddress(addr.id)}
                className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                  selectedSavedAddressId === addr.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-500/40'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {addr.title?.toLowerCase().includes('office') ? (
                    <Briefcase className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  ) : (
                    <Home className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{addr.title || 'Saved Location'}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                      {addr.street || ''}{addr.area ? `, ${addr.area}` : ''}
                    </span>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0 ml-2">
                  {distFromRef.toFixed(2)} km
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-2 dark:bg-[#111827] dark:border-slate-800">
        <h3 className="font-extrabold text-sm text-slate-900 tracking-tight dark:text-slate-100">{t('track.activePinDest')}</h3>
        <div className="flex items-start gap-2.5 pt-1">
          <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-slate-800 dark:text-slate-200">
              {targetSavedAddress?.title} ({targetSavedAddress?.recipient_name})
            </p>
            <p className="text-slate-600 mt-0.5 dark:text-slate-400">
              {targetSavedAddress?.street}, {targetSavedAddress?.area}, {targetSavedAddress?.city}
            </p>
            <p className="text-slate-400 text-xs mt-0.5">
              {t('track.phoneLabel', { phone: targetSavedAddress?.phone || '' })}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800">
        <h3 className="font-extrabold text-sm text-slate-900 tracking-tight pb-2 border-b border-slate-100 dark:text-slate-100 dark:border-slate-800">
          {t('track.orderReceipt')}
        </h3>
        {(order.items_by_vendor || []).map((vendorGroup, idx) => (
          <div key={idx} className="space-y-2 text-sm">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
              <Store className="w-4 h-4 text-emerald-600" />
              <span>{vendorGroup?.vendor?.name || 'Local Store'}</span>
            </div>
            {(vendorGroup?.items || []).map((item, i) => {
              const itemThumb = resolveOptionalMediaUrl(item.image_url);
              return (
                <div key={i} className="flex items-center justify-between gap-2.5 text-slate-600 pl-2 dark:text-slate-400">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                      {itemThumb ? (
                        <img
                          src={itemThumb}
                          alt={item.product_name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Package className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="truncate block max-w-[180px] text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                        {item.quantity}x {item.product_name}
                      </span>
                      {(item.color || item.size || item.weight || item.variant_name) && (
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                          {[item.color, item.size, item.weight, item.variant_name].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="tabular-nums font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                    {formatPrice(item.total)}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
        <div className="pt-3 border-t border-slate-100 space-y-1.5 text-sm dark:border-slate-800">
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>{t('track.subtotal')}</span>
            <span className="tabular-nums text-slate-800 dark:text-slate-200">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>{t('track.deliveryCharge')}</span>
            <span className={`tabular-nums font-bold ${Number(order.delivery_fee || 0) > 0 ? 'text-slate-800 dark:text-slate-200' : 'text-[#16A34A]'}`}>
              {Number(order.delivery_fee || 0) > 0 ? formatPrice(Number(order.delivery_fee)) : t('common.free')}
            </span>
          </div>
          {Number(order.tax_total || 0) > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Tax / VAT</span>
              <span className="tabular-nums text-slate-800 dark:text-slate-200">{formatPrice(Number(order.tax_total))}</span>
            </div>
          )}
          {order.handling_fee > 0 && (
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>{t('track.handlingFee')}</span>
              <span className="tabular-nums text-slate-800 dark:text-slate-200">{formatPrice(order.handling_fee)}</span>
            </div>
          )}
          {order.coupon_discount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold dark:text-emerald-400">
              <span>{t('track.couponDiscount')}</span>
              <span className="tabular-nums">- {formatPrice(order.coupon_discount)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-base text-slate-900 dark:text-slate-100 dark:border-slate-800">
            <span>{t('track.totalPaid')}</span>
            <span className="text-lg text-emerald-700 tabular-nums dark:text-emerald-400">
              {formatPrice(order.total_amount)}
            </span>
          </div>
        </div>
        <div className="pt-1 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <div>
            {t('track.paymentLabel')}{' '}
            <strong className="text-slate-800 dark:text-slate-200">{(order?.payment_method || 'COD').replace(/_/g, ' ')}</strong> (
            {order?.payment_status || 'PENDING'})
          </div>
          {order?.scheduled_date && (
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
              <span>
                Scheduled: {order.scheduled_date}
                {order.scheduled_time_slot ? ` (${order.scheduled_time_slot})` : ''}
              </span>
            </div>
          )}
          {order?.alternate_phone && (
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>Alternate Contact: {order.alternate_phone}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
