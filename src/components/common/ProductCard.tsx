import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product } from '../../types';
import { useApp } from '../../context';
import { translateDurationText } from '../../i18n';
import { resolveOptionalMediaUrl } from '../../utils';
import { Plus, Minus, Heart, Star, Clock, Sparkles, MapPin } from 'lucide-react';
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
    t,
    formatPrice,
    language
  } = useApp();
  const [imageError, setImageError] = useState(false);
  useEffect(() => {
    setImageError(false);
  }, [product.image_url]);
  const distanceInfo = getDistanceToVendor(product);

  // Find if this product is in cart
  const cartItem = cart?.items.find((item) => item.product_id === product.id);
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
    navigate(`/product/${product.id}`);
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
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300/80 p-3.5 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer relative select-none h-full"
    >
      {/* Top badges & Wishlist */}
      <div className="flex items-start justify-between absolute top-5 left-5 right-5 z-10 pointer-events-none gap-1">
        <div className="flex flex-col gap-1 items-start">
          {(product.discount_percentage || 0) > 0 && (
            <span className="bg-amber-50 border border-amber-200 text-amber-700 font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums shadow-2xs">
              {t('pdp.offBadge', { pct: product.discount_percentage || 0 })}
            </span>
          )}
          {product.is_organic && (
            <span className="bg-emerald-50 border border-emerald-200 text-[#059669] font-semibold text-[11px] px-2.5 py-0.5 rounded-full">
              {t('common.organic')}
            </span>
          )}
          {Boolean((product as any).age_restricted || (product as any).is_age_restricted) && (
            <span className="bg-rose-50 border border-rose-200 text-rose-600 font-semibold text-[11px] px-2.5 py-0.5 rounded-full">
              18+ Only
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.78 }}
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="pointer-events-auto w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-2xs border border-slate-200/80 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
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
      <div className="relative w-full aspect-square bg-[#F8FAFC] border border-slate-100 rounded-xl overflow-hidden mb-3 flex items-center justify-center">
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
          <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-slate-100 flex flex-col items-center justify-center p-3 text-center">
            <Sparkles className="w-6 h-6 text-[#059669] mb-1" />
            <span className="text-xs font-semibold text-slate-600 line-clamp-2">{product.name}</span>
          </div>
        )}

        {/* Delivery ETA pill */}
        <div className="absolute bottom-2 left-2 bg-emerald-50/95 border border-emerald-200 text-[#059669] text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 tabular-nums shadow-2xs">
          <Clock className="w-3 h-3 text-[#059669]" />
          <span>{distanceInfo?.etaText || translateDurationText('10-15 mins', language)}</span>
        </div>
      </div>

      {/* Product Information */}
      <div className="flex-1 flex flex-col">
        {/* Unit & Vendor */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1">
          <span className="font-medium text-slate-500 shrink-0">{product.unit || 'Standard'}</span>
          <span
            onClick={handleStoreClick}
            className={`flex-1 min-w-0 truncate text-right font-medium ${storeSlug ? 'hover:text-[#059669] hover:underline cursor-pointer' : ''}`}
            title={product.vendor?.name || 'Local Mart'}
          >
            {product.vendor?.name || 'Local Mart'}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-[13px] sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug tracking-tight group-hover:text-[#059669] transition-colors mb-2">
          {product.name}
        </h3>

        {/* Rating & Distance pills */}
        <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-500 mb-3">
          <span className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-0.5 rounded-full font-semibold tabular-nums">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
            <span>{product.rating || 4.8}</span>
          </span>
          <span className="text-slate-400 tabular-nums">({product.reviews_count || 12})</span>
          <span className="inline-flex items-center gap-0.5 text-slate-500 font-medium tabular-nums ml-auto">
            <MapPin className="w-3 h-3 text-[#059669] shrink-0" />
            <span>{distanceInfo?.distanceText || translateDurationText('0.8 km', language)}</span>
          </span>
        </div>

        {/* Low stock / Out of stock indicator */}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold tabular-nums mb-2">
            {t('common.onlyLeft', { count: product.stock })}
          </span>
        )}
        {!product.in_stock && (
          <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-[11px] font-semibold mb-2">
            {t('common.outOfStock')}
          </span>
        )}

        {/* Price & Add to Cart Container */}
        <div className="pt-2.5 border-t border-slate-100 mt-auto flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-base font-extrabold text-slate-900 tabular-nums leading-tight">
              {formatPrice(product.discounted_price)}
            </span>
            {(product.original_price || 0) > (product.discounted_price || 0) && (
              <span className="text-[11px] text-slate-400 line-through tabular-nums">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          {/* Stepper or Add Button with Spring Taps */}
          <div className="shrink-0">
            {!product.in_stock ? (
              <button
                disabled
                className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-semibold cursor-not-allowed whitespace-nowrap"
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
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-[#059669] border border-emerald-200 text-[#059669] hover:text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('common.add')}</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
