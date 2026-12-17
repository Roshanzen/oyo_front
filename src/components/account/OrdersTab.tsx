import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, RotateCcw, Store } from 'lucide-react';
import { translateOrderStatus, TranslatorFn } from '../../i18n';
import { Language, Order, UserProfile } from '../../types';

interface OrdersTabProps {
  user: UserProfile | null;
  orders: Order[];
  loadingOrders: boolean;
  reorderingId: string | null;
  language: Language;
  t: TranslatorFn;
  formatPrice: (n: number) => string;
  onOpenLogin: () => void;
  onReorder: (orderId: string) => void;
  onRequestRefund: (order: Order) => void;
}

export default function OrdersTab({
  user,
  orders,
  loadingOrders,
  reorderingId,
  language,
  t,
  formatPrice,
  onOpenLogin,
  onReorder,
  onRequestRefund,
}: OrdersTabProps) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  return (
    <div className="space-y-4">
      <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">{t('account.pastOrdersTitle')}</h2>
      {!user ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-center space-y-3 dark:bg-[#111827] dark:border-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400">Please sign in to inspect your order history.</p>
          <button
            onClick={onOpenLogin}
            className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs cursor-pointer"
          >
            {t('header.signIn')}
          </button>
        </div>
      ) : loadingOrders ? (
        <div className="h-32 bg-slate-200 rounded-2xl animate-pulse dark:bg-slate-700" />
      ) : safeOrders.length > 0 ? (
        safeOrders.map((o) => (
          <div
            key={o.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-sm sm:text-base text-slate-900 tabular-nums dark:text-slate-100">{o.order_number}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    o.status === 'DELIVERED'
                      ? 'bg-emerald-50 border-emerald-200 text-[#059669] dark:bg-emerald-950/60 dark:border-emerald-800/70'
                      : o.status === 'CANCELLED'
                      ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/50 dark:border-rose-800/70'
                      : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800/70'
                  }`}>
                    {translateOrderStatus(o.status, language)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums dark:text-slate-400">
                  {t('account.placedAt', {
                    date: new Date(o.created_at).toLocaleDateString(),
                    time: new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  })}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => onReorder(o.id)}
                  disabled={reorderingId === o.id}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === 'ne' ? 'फेरि अर्डर' : 'Reorder'}</span>
                </button>
                {o.status !== 'CANCELLED' && (
                  <button
                    onClick={() => onRequestRefund(o)}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold cursor-pointer dark:bg-amber-950/50 dark:border-amber-800/70"
                  >
                    {language === 'ne' ? 'फिर्ता अनुरोध' : 'Request Refund'}
                  </button>
                )}
                <Link
                  to={`/orders/${o.id}`}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-1.5"
                >
                  <span>{t('account.liveTracking')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              {(o.items_by_vendor || []).length > 0 ? (
                (o.items_by_vendor || []).map((vg, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 dark:bg-slate-800/70 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {vg.vendor?.name || 'Local Store'}:
                      </span>
                      <span className="text-slate-600 truncate dark:text-slate-400">
                        {(vg.items || []).length > 0
                          ? vg.items
                              .map((i) => {
                                const varText = [i.color, i.size, i.weight, i.variant_name].filter(Boolean).join('/');
                                return `${i.quantity}x ${i.product_name || 'Item'}${varText ? ` (${varText})` : i.unit ? ` (${i.unit})` : ''}`;
                              })
                              .join(', ')
                          : language === 'ne' ? 'सामान संलग्न छ' : 'Items attached'}
                      </span>
                    </div>

                    {vg.items && vg.items.length > 0 && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {vg.items.slice(0, 3).map((it, itIdx) =>
                          it.image_url ? (
                            <img
                              key={itIdx}
                              src={it.image_url}
                              alt={it.product_name}
                              className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-800"
                            />
                          ) : null
                        )}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-2 text-slate-500 p-2 text-xs dark:text-slate-400">
                  <Package className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{language === 'ne' ? 'अर्डरका सामानहरू प्याक हुँदैछन्' : 'Order items being fulfilled'}</span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 dark:text-slate-400">
                <span>
                  {t('account.totalPaid')}{' '}
                  <strong className="text-slate-900 font-bold dark:text-slate-100">
                    {formatPrice(Number(o.total_amount ?? o.grand_total ?? 0))}
                  </strong>
                </span>
                <span>
                  Subtotal: <strong className="text-slate-700 dark:text-slate-300">{formatPrice(Number(o.subtotal || 0))}</strong>
                </span>
                <span>
                  Delivery:{' '}
                  <strong className="text-slate-700 dark:text-slate-300">
                    {Number(o.delivery_fee || 0) > 0 ? formatPrice(Number(o.delivery_fee)) : 'Free'}
                  </strong>
                </span>
                <span>
                  {(o.payment_method || 'COD').replace(/_/g, ' ')} · {o.payment_status || 'UNPAID'}
                </span>
              </div>
              <Link
                to={`/orders/${o.id}`}
                className="text-xs font-bold text-[#059669] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>View Full Receipt &amp; Timeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))
      ) : (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-3 dark:bg-[#111827] dark:border-slate-800">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{t('account.noOrdersTitle')}</h3>
          <p className="text-sm text-slate-400">{t('account.noOrdersSub')}</p>
        </div>
      )}
    </div>
  );
}
