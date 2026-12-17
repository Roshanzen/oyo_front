import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Clock, MapPin, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { StoreOfferComparison } from '../../types';

interface StoreComparisonPanelProps {
  offers: StoreOfferComparison[];
  formatPrice: (amount: number) => string;
  onAddOfferToCart?: (offer: StoreOfferComparison) => void;
}

export default function StoreComparisonPanel({
  offers,
  formatPrice,
  onAddOfferToCart,
}: StoreComparisonPanelProps) {
  const navigate = useNavigate();

  if (!Array.isArray(offers) || offers.length === 0) {
    return null;
  }

  return (
    <div
      data-testid="compare-other-stores"
      className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Compare with other stores
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live seller stock, store pricing, and delivery speed ({offers.length}{' '}
            {offers.length === 1 ? 'store' : 'stores'})
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {offers.map((offer) => (
          <div
            key={offer.product_id}
            className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              offer.is_current_product
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
            }`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {offer.store_name || offer.vendor_name}
                </span>

                {offer.is_current_product && (
                  <span className="px-2 py-0.5 rounded-full bg-[#059669] text-white text-[10px] font-bold">
                    Current Seller
                  </span>
                )}
                {offer.is_best_price && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-[10px] font-bold">
                    <Tag className="w-2.5 h-2.5" />
                    <span>Best Price Seller</span>
                  </span>
                )}
                {offer.is_nearest_store && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-[10px] font-bold">
                    <MapPin className="w-2.5 h-2.5" />
                    <span>Nearest Available Store</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3 h-3 text-[#059669]" />
                  <span>{offer.delivery_time || 'Set location for ETA'}</span>
                  {offer.distance_km !== null && offer.distance_km !== undefined && (
                    <span>
                      ({offer.distance_km < 1 ? `${Math.round(offer.distance_km * 1000)} m` : `${offer.distance_km.toFixed(1)} km`})
                    </span>
                  )}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    offer.in_stock
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>
                    {offer.in_stock ? `In Stock (${offer.stock_quantity} left)` : 'Out of Stock'}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <div className="text-left sm:text-right">
                <span className="block text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatPrice(offer.price)}
                </span>
                {offer.original_price > offer.price && (
                  <span className="block text-[11px] text-slate-400 line-through tabular-nums">
                    {formatPrice(offer.original_price)}
                  </span>
                )}
              </div>

              {!offer.is_current_product ? (
                <button
                  type="button"
                  onClick={() => navigate(`/product/${offer.product_slug || offer.product_id}`)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 hover:border-[#059669] text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-[#059669] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Switch Seller</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                onAddOfferToCart &&
                offer.in_stock && (
                  <button
                    type="button"
                    onClick={() => onAddOfferToCart(offer)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>+ Add</span>
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
