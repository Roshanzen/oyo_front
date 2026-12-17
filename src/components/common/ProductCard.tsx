import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product } from '../../types';
import { useApp } from '../../context';
import { isEdibleCategoryDescriptor, resolveOptionalMediaUrl, resolveProductCardUnitLabel } from '../../utils';
import { Plus, Minus, Heart, Star, Sparkles, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const {
    cart,
    addToCart,
    updateCartQuantity,
    isWishlisted,
    toggleWishlist,
    getDistanceToVendor,
    setLocationModalOpen,
    t,
    formatPrice,
  } = useApp();
  const [imageError, setImageError] = useState(false);
  useEffect(() => {
    setImageError(false);
  }, [product.image_url]);
  const distanceInfo = getDistanceToVendor(product);
  const cardUnitLabel = resolveProductCardUnitLabel(product);
  const isEdibleItem =
    Boolean(product.is_edible) ||
    isEdibleCategoryDescriptor(
      product.category as any,
      product.category_slug,
      product.category?.name
    );
  const displayUnitTag = product.unit_label || cardUnitLabel;

  // Find if this product is in cart
  const cartItem = Array.isArray(cart?.items)
    ? cart.items.find((item) => item.product_id === product.id)
    : undefined;
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  const wishlisted = isWishlisted(product.id);

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItem) {
      updateCartQuantity(cartItem.id, quantityInCart + 1);
    } else {
      addToCart(product.id, 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItem) {
      updateCartQuantity(cartItem.id, quantityInCart - 1);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleCardClick = () => {
    navigate(`/product/${product.slug || product.id}`);
  };

  const storeSlug = (product.vendor as unknown as Record<string, unknown>)?.slug || product.vendor?.id || '';

  const handleStoreClick = (e: React.MouseEvent) => {
    if (storeSlug) {
      e.stopPropagation();
      navigate(`/stores/${storeSlug}`);
    }
  };

  return (
    <motion.div
      onClick={handleCardClick}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
      whileTap={{ scale: 0.985 }}
      className="group bg-white dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-emerald-300/80 dark:hover:border-emerald-500/70 p-3.5 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer relative select-none h-full"
    >
      {/* Top badges & Wishlist */}
      <div className="flex items-start justify-between absolute top-5 left-5 right-5 z-10 pointer-events-none gap-1">
        <div className="flex flex-col gap-1 items-start">
          {(product.discount_percentage || 0) > 0 && (
            <span className="bg-amber-50 border border-amber-200 text-amber-700 font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums shadow-2xs dark:bg-amber-950/50 dark:border-amber-800/70">
              {t('pdp.offBadge', { pct: product.discount_percentage || 0 })}
            </span>
          )}
          {product.is_organic === true && isEdibleItem && (
            <span className="bg-emerald-50 border border-emerald-200 text-[#059669] font-semibold text-[11px] px-2.5 py-0.5 rounded-full dark:bg-emerald-950/60 dark:border-emerald-800/70">
              {t('common.organic')}
            </span>
          )}
          {!product.is_organic && isEdibleItem && product.prep_or_harvest_note && (
            <span className="bg-emerald-50 border border-emerald-200 text-[#059669] font-semibold text-[11px] px-2.5 py-0.5 rounded-full dark:bg-emerald-950/60 dark:border-emerald-800/70">
              {product.prep_or_harvest_note}
            </span>
          )}
          {isEdibleItem && typeof product.is_veg === 'boolean' && (
            <span
              title={product.is_veg ? 'Pure Veg' : 'Non-Veg'}
              aria-label={product.is_veg ? 'Pure Veg' : 'Non-Veg'}
              className={`inline-flex items-center justify-center w-4.5 h-4.5 rounded-xs bg-white/95 border ${
                product.is_veg ? 'border-emerald-600' : 'border-rose-600'
              } shadow-2xs`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  product.is_veg ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              />
            </span>
          )}
          {Boolean((product as any).age_restricted || (product as any).is_age_restricted) && (
            <span className="bg-rose-50 border border-rose-200 text-rose-600 font-semibold text-[11px] px-2.5 py-0.5 rounded-full dark:bg-rose-950/50 dark:border-rose-800/70">
              18+ Only
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.78 }}
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="pointer-events-auto w-8 h-8 rounded-full bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs shadow-2xs border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
        >
          <motion.div
            animate={wishlisted ? { scale: [1, 1.35, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Heart
              className={`w-4 h-4 ${
                wishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
              }`}
            />
          </motion.div>
        </motion.button>
      </div>

      {/* Product Image */}
      <div className="relative w-full aspect-square bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/70 rounded-xl overflow-hidden mb-2.5 flex items-center justify-center">
        {!imageError && resolveOptionalMediaUrl(product.image_url) ? (
          <img
            src={resolveOptionalMediaUrl(product.image_url)!}
            alt={product.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-slate-100 dark:from-emerald-950/50 dark:to-slate-900 flex flex-col items-center justify-center p-3 text-center">
            <Sparkles className="w-6 h-6 text-[#059669] dark:text-emerald-400 mb-1" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 line-clamp-2">{product.name}</span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="flex-1 flex flex-col gap-1.5">
        {/* Unit / Variant & Vendor */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 min-h-[1rem]">
          {displayUnitTag && (
            <span className="font-medium text-slate-500 dark:text-slate-400 shrink-0 truncate max-w-[48%]">{displayUnitTag}</span>
          )}
          <span
            onClick={handleStoreClick}
            className={`flex-1 min-w-0 truncate ${displayUnitTag ? 'text-right' : 'text-left'} font-medium ${storeSlug ? 'hover:text-[#059669] dark:hover:text-emerald-400 hover:underline cursor-pointer' : ''}`}
            title={product.store_name || product.vendor?.name || 'Local Mart'}
          >
            {product.store_name || product.vendor?.name || 'Local Mart'}
          </span>
        </div>

        {/* Title (fixed 2-line height so 1-line and 2-line titles stay aligned) */}
        <h3 className="text-[13px] sm:text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 min-h-[2.75rem] leading-snug tracking-tight group-hover:text-[#059669] dark:group-hover:text-emerald-400 transition-colors">
          {product.name}
        </h3>

        {/* Bottom-Pinned Metadata & Footer Wrapper */}
        <div className="mt-auto pt-1 flex flex-col gap-1.5" data-testid="product-card-bottom-group">
          {/* Rating & Dynamic Real Stock */}
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 min-h-[1.375rem]">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full font-semibold tabular-nums">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                <span>
                  {Number(product.reviews_count || 0) > 0 && Number(product.rating || 0) > 0
                    ? Number(product.rating).toFixed(1)
                    : 'New'}
                </span>
              </span>
              <span className="text-slate-400 dark:text-slate-400 tabular-nums">
                ({Number(product.reviews_count ?? 0)})
              </span>
            </div>
            {typeof product.stock === 'number' && (
              <span
                data-testid="product-card-stock"
                className={`font-semibold tabular-nums truncate ${
                  product.stock <= 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : product.stock <= 5
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-[#059669] dark:text-emerald-400'
                }`}
              >
                {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
              </span>
            )}
          </div>

          {/* Dynamic Road Distance & Delivery ETA Row */}
          <div className="flex items-center min-h-[1.125rem]">
            {distanceInfo?.needsLocation ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLocationModalOpen(true);
                }}
                aria-label={distanceInfo?.etaText || 'Set location for ETA'}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#059669] dark:text-emerald-400 hover:underline tabular-nums cursor-pointer truncate"
              >
                <MapPin className="w-3 h-3 text-[#059669] dark:text-emerald-400 shrink-0" />
                <span className="truncate">{distanceInfo?.distanceText || 'Set location for ETA'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLocationModalOpen(true);
                }}
                title="Change delivery location"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 tabular-nums cursor-pointer text-left truncate max-w-full"
              >
                <MapPin className="w-3 h-3 text-[#059669] dark:text-emerald-400 shrink-0" />
                {distanceInfo?.hasStoreLocation ? (
                  <span className="truncate">
                    {distanceInfo?.distanceText} · {distanceInfo?.etaText}
                  </span>
                ) : (
                  <span className="truncate">{distanceInfo?.distanceText || 'Distance unavailable'}</span>
                )}
              </button>
            )}
          </div>

          {/* Price & Add to Cart Container */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 min-h-[2.75rem]">
          <div className="flex flex-col min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums leading-tight">
                {formatPrice(product.discounted_price)}
              </span>
              {isEdibleItem && displayUnitTag && (
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  / {displayUnitTag.replace(/^per\s+/i, '')}
                </span>
              )}
            </div>
            {(product.original_price || 0) > (product.discounted_price || 0) && (
              <span className="text-[11px] text-slate-400 dark:text-slate-400 line-through tabular-nums">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          {/* Stepper or Add Button with Spring Taps */}
          <div className="shrink-0">
            {(!product.in_stock || (typeof product.stock === 'number' && product.stock <= 0)) ? (
              <button
                disabled
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 text-xs font-semibold cursor-not-allowed whitespace-nowrap"
              >
                {t('common.soldOut')}
              </button>
            ) : quantityInCart > 0 ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center bg-[#059669] text-white rounded-xl shadow-2xs overflow-hidden"
              >
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={handleDecrement}
                  aria-label="Decrease quantity"
                  className="p-1.5 px-2 hover:bg-[#047857] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </motion.button>
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={quantityInCart}
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="px-1.5 text-xs font-extrabold tabular-nums select-none min-w-[20px] text-center"
                  >
                    {quantityInCart}
                  </motion.span>
                </AnimatePresence>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={handleIncrement}
                  aria-label="Increase quantity"
                  className="p-1.5 px-2 hover:bg-[#047857] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </motion.button>
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.92 }}
                onClick={handleIncrement}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-[#059669] border border-emerald-200 dark:border-emerald-500/50 text-[#059669] dark:text-emerald-400 dark:hover:bg-emerald-600 hover:text-white dark:hover:text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('common.add')}</span>
              </motion.button>
            )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
