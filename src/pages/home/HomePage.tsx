import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Advertisement } from '../../types';
import { useApp } from '../../context';
import { useHeroBanners, useHomeData } from '../../hooks';
import { isExternalHttpUrl, resolveOptionalMediaUrl } from '../../utils';
import PromotionalCarousel from '../../components/common/PromotionalCarousel';
import ProductSection from '../../components/common/ProductSection';
import ShopByCategorySection from '../../components/home/ShopByCategorySection';
import { VendorMapModal } from '../../components/modals/VendorMapModal';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import {
  Store,
  Clock,
  Sparkles,
  ArrowRight,
  Star,
  CheckCircle,
  MapPin,
  Megaphone,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { translateCategoryName, translateCategoryDescription } from '../../i18n';

export default function HomePage() {
  const navigate = useNavigate();
  const { setBecomeSellerModalOpen, getDistanceToVendor, currentAddress, publicSettings, t, language } = useApp();
  const {
    products,
    vendors,
    categories,
    sections,
    advertisements,
    topAds,
    midAds,
    bottomAds,
    loading,
    error,
    reload: loadHomeData,
    trackAdClick,
  } = useHomeData();
  const [vendorMapOpen, setVendorMapOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const {
    banners,
    heroBanners,
    loading: bannersLoading,
    error: bannersError,
    refetch: refetchBanners,
  } = useHeroBanners();

  const markBrokenImage = (key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  const vendorScrollRef = useRef<HTMLDivElement>(null);
  const [canVendorScrollLeft, setCanVendorScrollLeft] = useState(false);
  const [canVendorScrollRight, setCanVendorScrollRight] = useState(false);

  const checkVendorScroll = useCallback(() => {
    const el = vendorScrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanVendorScrollLeft(scrollLeft > 6);
    setCanVendorScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  }, []);

  useEffect(() => {
    checkVendorScroll();
    const el = vendorScrollRef.current;
    if (!el) return;

    el.addEventListener('scroll', checkVendorScroll, { passive: true });
    window.addEventListener('resize', checkVendorScroll);

    return () => {
      el.removeEventListener('scroll', checkVendorScroll);
      window.removeEventListener('resize', checkVendorScroll);
    };
  }, [checkVendorScroll, vendors]);

  const handleVendorScroll = (direction: 'left' | 'right') => {
    const el = vendorScrollRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.75, 280);
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleAdClick = (ad: Advertisement) => {
    trackAdClick(ad.db_id);
    const dest = ad.destination_url?.trim();
    if (!dest) return;
    if (isExternalHttpUrl(dest)) {
      window.location.href = dest;
    } else {
      navigate(dest);
    }
  };

  const {
    bestSellers,
    trending,
    freshArrivals,
    recommended,
    dailyEssentials,
    topDeals,
  } = sections;

  const supportInfo = publicSettings?.store_support;

  return (
    <div className="pb-16 md:pb-12">
      {/* Dynamic Promotional Banner Carousel */}
      <PromotionalCarousel
        banners={heroBanners && heroBanners.length > 0 ? heroBanners : banners}
        loading={bannersLoading}
        error={bannersError}
        onRetry={refetchBanners}
      />

      {/* Error + Retry State */}
      {error && (
        <div className="w-full px-4 sm:px-6 lg:px-10 pt-4">
          <ErrorAlert message={error} onRetry={loadHomeData} />
        </div>
      )}

      {/* Empty Catalog State */}
      {!loading && !error && products.length === 0 && (
        <div className="w-full px-4 sm:px-6 lg:px-10 py-10">
          <div className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-center space-y-2">
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">No active products available</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Check back shortly or browse active categories once sellers publish items.
            </p>
          </div>
        </div>
      )}

      {/* 1. Best Sellers Section */}
      <ProductSection
        title={t('home.bestSellersTitle')}
        subtitle={t('home.bestSellersSub')}
        products={bestSellers}
        loading={loading}
        viewAllLink="/search?section=best_sellers"
      />

      {/* 2. Trending Products Section */}
      <ProductSection
        title={t('home.trendingTitle')}
        subtitle={t('home.trendingSub')}
        products={trending}
        loading={loading}
        viewAllLink="/search?section=trending"
      />

      {/* 7. Shop by Category (Visual Grid) */}
      <ShopByCategorySection
        initialCategories={categories}
        initialLoading={loading}
      />

      {/* Mid-page Dynamic Advertisements — Ezeyhostel Hero Emerald Card Hierarchy */}
      {midAds.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-10 py-4">
          <div className={`grid grid-cols-1 ${midAds.length > 1 ? 'md:grid-cols-2' : ''} gap-4`}>
            {midAds.map((ad) => {
              const adKey = `ad-${ad.id}`;
              const titleText = language === 'ne' && ad.title_ne ? ad.title_ne : ad.title;
              const subText = language === 'ne' && ad.subtitle_ne ? ad.subtitle_ne : ad.subtitle;
              return (
                <motion.button
                  key={ad.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleAdClick(ad)}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#065F46] via-[#047857] to-[#059669] text-white text-left min-h-[156px] flex items-center justify-between gap-4 p-5 sm:p-6 group cursor-pointer shadow-md"
                >
                  {resolveOptionalMediaUrl(ad.image_url) && !brokenImages[adKey] && (
                    <img
                      src={resolveOptionalMediaUrl(ad.image_url)!}
                      alt={titleText}
                      referrerPolicy="no-referrer"
                      onError={() => markBrokenImage(adKey)}
                      className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="relative z-10 max-w-lg">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full mb-2.5">
                      <Megaphone className="w-3 h-3" />
                      <span>Featured Spotlight</span>
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">{titleText}</h3>
                    {subText && <p className="text-xs sm:text-sm text-emerald-50/90 mt-1 line-clamp-2">{subText}</p>}
                  </div>
                  <span className="relative z-10 hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#047857] font-bold text-xs shadow-sm shrink-0">
                    <span>Explore Offer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Fresh Arrivals Section */}
      <ProductSection
        title={t('home.freshArrivalsTitle')}
        subtitle={t('home.freshArrivalsSub')}
        products={freshArrivals}
        loading={loading}
        viewAllLink="/search?section=fresh_arrivals"
      />

      {/* 4. Recommended for You Section */}
      <ProductSection
        title={t('home.recommendedTitle')}
        subtitle={t('home.recommendedSub')}
        products={recommended}
        loading={loading}
        viewAllLink="/search?section=recommended"
      />

      {/* 5. Daily Essentials Section */}
      <ProductSection
        title={t('home.dailyEssentialsTitle')}
        subtitle={t('home.dailyEssentialsSub')}
        products={dailyEssentials}
        loading={loading}
        viewAllLink="/search?section=daily_essentials"
      />

      {/* 6. Top Deals Section */}
      <ProductSection
        title={t('home.topDealsTitle')}
        subtitle={t('home.topDealsSub')}
        products={topDeals}
        loading={loading}
        viewAllLink="/search?section=top_deals"
      />

      {/* Bottom Dynamic Advertisements */}
      {bottomAds.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-10 py-4">
          <div className="grid grid-cols-1 gap-4">
            {bottomAds.map((ad) => {
              const adKey = `ad-btm-${ad.id}`;
              const titleText = language === 'ne' && ad.title_ne ? ad.title_ne : ad.title;
              const subText = language === 'ne' && ad.subtitle_ne ? ad.subtitle_ne : ad.subtitle;
              return (
                <motion.button
                  key={ad.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  onClick={() => handleAdClick(ad)}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#065F46] via-[#047857] to-[#059669] text-white text-left min-h-[140px] flex items-center justify-between gap-4 p-5 sm:p-6 group cursor-pointer shadow-md"
                >
                  {resolveOptionalMediaUrl(ad.image_url) && !brokenImages[adKey] && (
                    <img
                      src={resolveOptionalMediaUrl(ad.image_url)!}
                      alt={titleText}
                      referrerPolicy="no-referrer"
                      onError={() => markBrokenImage(adKey)}
                      className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="relative z-10 max-w-2xl">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/15 backdrop-blur-xs rounded-full px-3 py-1 mb-2 text-white">
                      <Sparkles className="w-3 h-3" />
                      <span>Express Delivery in 25 mins</span>
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">{titleText}</h3>
                    {subText && <p className="text-xs sm:text-sm text-emerald-50/90 mt-1">{subText}</p>}
                  </div>
                  <div className="relative z-10 hidden sm:flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#047857] font-bold text-xs shadow-sm shrink-0">
                    <span>Shop Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. Popular Nearby Vendors */}
      <section className="py-6 sm:py-8 bg-[#F8FAFC] border-t border-slate-200/80 transition-colors duration-200 select-none">
        <div className="w-full px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between mb-4 sm:mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[11px] font-semibold mb-1.5">
                <Store className="w-3.5 h-3.5" />
                <span>{t('home.hyperlocalBadge')}</span>
              </span>
              <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900">
                {t('home.nearbyVendorsTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {t('home.nearbyVendorsSub')}
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setVendorMapOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:border-emerald-300 text-[#059669] border border-slate-200/80 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
              >
                <MapPin className="w-4 h-4 text-[#059669]" />
                <span>{t('home.exploreMaps')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>

              {/* Desktop Navigation Arrows */}
              <div className="hidden sm:flex items-center gap-1.5 pl-1">
                <button
                  type="button"
                  onClick={() => handleVendorScroll('left')}
                  disabled={!canVendorScrollLeft}
                  aria-label="Scroll vendors left"
                  className={`w-8 h-8 rounded-full border bg-white flex items-center justify-center transition-all ${
                    canVendorScrollLeft
                      ? 'border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-emerald-300 cursor-pointer shadow-2xs'
                      : 'border-slate-200 text-slate-300 cursor-not-allowed opacity-40'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleVendorScroll('right')}
                  disabled={!canVendorScrollRight}
                  aria-label="Scroll vendors right"
                  className={`w-8 h-8 rounded-full border bg-white flex items-center justify-center transition-all ${
                    canVendorScrollRight
                      ? 'border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-emerald-300 cursor-pointer shadow-2xs'
                      : 'border-slate-200 text-slate-300 cursor-not-allowed opacity-40'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal Slidable Vendor Row with Floating Controls */}
          <div className="relative group/vendor-carousel">
            {/* Floating Left Arrow */}
            {canVendorScrollLeft && (
              <button
                type="button"
                onClick={() => handleVendorScroll('left')}
                aria-label="Scroll vendors left"
                className="hidden md:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:bg-slate-50 hover:text-[#059669] transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Floating Right Arrow */}
            {canVendorScrollRight && (
              <button
                type="button"
                onClick={() => handleVendorScroll('right')}
                aria-label="Scroll vendors right"
                className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:bg-slate-50 hover:text-[#059669] transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            <div
              ref={vendorScrollRef}
              className="flex items-stretch gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-3 pt-1 px-1 -mx-1"
            >
              {vendors.map((vendor) => {
                const vDist = getDistanceToVendor(vendor.id);
                const vImgKey = `vendor-${vendor.id}`;
                return (
                  <motion.div
                    key={vendor.id}
                    whileHover={{ y: -3, transition: { duration: 0.18 } }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => navigate(`/stores/${vendor.slug || vendor.id}`)}
                    className="w-[260px] sm:w-[280px] md:w-[300px] lg:w-[320px] shrink-0 snap-start p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-32 rounded-xl overflow-hidden mb-3 bg-[#F8FAFC] border border-slate-100">
                        {resolveOptionalMediaUrl(vendor.image) && !brokenImages[vImgKey] ? (
                          <img
                            src={resolveOptionalMediaUrl(vendor.image)!}
                            alt={vendor.name}
                            referrerPolicy="no-referrer"
                            onError={() => markBrokenImage(vImgKey)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-emerald-50 flex items-center justify-center">
                            <Store className="w-8 h-8 text-[#059669]" />
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mb-2.5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] font-bold flex items-center justify-center shrink-0 text-sm">
                          {(vendor.name || 'S').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#059669] transition-colors truncate tracking-tight">
                            {vendor.name}
                          </h3>
                          <p className="text-xs text-slate-500 truncate">
                            {vendor.location || vendor.area}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center flex-wrap gap-1.5 mb-2.5">
                        {vendor.verified && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[11px] font-semibold">
                            <CheckCircle className="w-3 h-3" />
                            <span>Verified Store</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold tabular-nums">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>{vendor.rating}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium tabular-nums mb-2.5">
                        <MapPin className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                        <span className="truncate">
                          {vDist.distanceText} · {vDist.etaText}
                        </span>
                      </div>
                    </div>

                    {vendor.tags && vendor.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-slate-100">
                        {vendor.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[#4F46E5] text-[11px] font-semibold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 
        Official Support & Footer Details (Rendered site-wide via shared CustomerLayout / Footer):
        Helpline: +977 9818638565 (tel:+9779818638565)
        Helpdesk Email: oyopasal@gmail.com (mailto:oyopasal@gmail.com)
        Matching Icons: Phone, Mail
        Legal & Portal Links: to="/privacy-policy", to="/vendor/privacy-policy"
      */}

      {/* Interactive Google Maps Nearby Vendors Explorer */}
      <VendorMapModal
        isOpen={vendorMapOpen}
        onClose={() => setVendorMapOpen(false)}
        vendors={vendors}
        onSelectVendor={(vId) => {
          const v = vendors.find((vend) => vend.id === vId);
          navigate(`/stores/${v?.slug || vId}`);
        }}
      />
    </div>
  );
}

