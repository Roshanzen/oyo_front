import React from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, Star, Zap } from 'lucide-react';
import { ChatProductOffer, Language } from '../../types';
import { resolveOptionalMediaUrl } from '../../utils';

interface ChatOfferCardProps {
  offer: ChatProductOffer;
  language: Language;
  formatPrice: (amount: number) => string;
  onAddToCart: (productId: string, quantity: number) => void;
  onBuyNow: (offer: ChatProductOffer) => void;
}

export default function ChatOfferCard({
  offer,
  language,
  formatPrice,
  onAddToCart,
  onBuyNow,
}: ChatOfferCardProps) {
  const imgSrc = resolveOptionalMediaUrl(offer.image_url);
  return (
    <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3 dark:bg-[#111827] dark:border-slate-800">
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={offer.name}
          className="w-12 h-12 rounded-xl object-cover bg-[#F8FAFC] border border-slate-100 shrink-0 dark:bg-slate-800/70 dark:border-slate-800"
        />
      ) : (
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 dark:bg-slate-800 dark:border-slate-700 text-slate-400">
          <Package className="w-5 h-5" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300">
            {offer.recommended_badge}
          </span>
          {typeof offer.vendor_rating === 'number' && offer.vendor_rating > 0 && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-semibold inline-flex items-center gap-0.5 tabular-nums dark:bg-amber-950/50 dark:border-amber-800/70">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              {offer.vendor_rating}
            </span>
          )}
          <span className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
            {offer.distance_km} km · ~{offer.eta_mins}m
          </span>
          {typeof offer.stock === 'number' && (
            <span className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              · {offer.stock} in stock
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 mt-1">
          <Link
            to={`/product/${(offer as any).slug || offer.product_id}`}
            className="font-bold text-slate-900 hover:text-[#059669] text-xs truncate dark:text-slate-100"
          >
            {offer.name} ({offer.unit})
          </Link>
          <Link
            to={`/product/${(offer as any).slug || offer.product_id}#compare-stores`}
            className="text-[10px] font-semibold text-[#059669] dark:text-emerald-400 hover:underline shrink-0"
          >
            Compare stores
          </Link>
        </div>
        <div className="text-[11px] text-slate-500 truncate dark:text-slate-400">{offer.vendor_name}</div>
        <div className="flex items-center justify-between gap-2 mt-1.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-extrabold text-slate-900 tabular-nums dark:text-slate-100">
              {formatPrice(offer.price)}
            </span>
            {offer.original_price > offer.price && (
              <span className="text-[11px] line-through text-slate-400 tabular-nums">{formatPrice(offer.original_price)}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAddToCart(offer.product_id, offer.suggested_quantity || 1)}
              className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors dark:bg-emerald-950/60 dark:border-emerald-800/70"
            >
              <ShoppingCart className="w-3 h-3" />
              <span>{language === 'ne' ? 'थप्नुहोस्' : '+ Cart'}</span>
            </button>
            <button
              type="button"
              onClick={() => onBuyNow(offer)}
              className="px-2.5 py-1 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Zap className="w-3 h-3" />
              <span>{language === 'ne' ? 'किन्नुहोस्' : 'Buy Now'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
