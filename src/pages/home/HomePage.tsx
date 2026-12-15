import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Advertisement, Product } from '../../types';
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
  Sparkles,
  ArrowRight,
  Star,
  CheckCircle,
  MapPin,
  Megaphone,
  Award,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';

export default function HomePage() {
  const navigate = useNavigate();
  const {
    getDistanceToVendor,
    currentCoordinates,
    setLocationModalOpen,
    t,
    language,
  } = useApp();
  const {
    products,
    vendors,
    categories,
    brands,
    sections,
    midAds,
    arrivalsDealsAds,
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

  const brandScrollRef = useRef<HTMLDivElement>(null);
  const [canBrandScrollLeft, setCanBrandScrollLeft] = useState(false);
  const [canBrandScrollRight, setCanBrandScrollRight] = useState(false);

  const checkScrollState = useCallback(
    (
      el: HTMLDivElement | null,
      setLeft: (v: boolean) => void,
      setRight: (v: boolean) => void
    ) => {
      if (!el) return;
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setLeft(scrollLeft > 6);
      setRight(scrollLeft + clientWidth < scrollWidth - 6);
    },
    []
  );

  const checkVendorScroll = useCallback(() => {
    checkScrollState(vendorScrollRef.current, setCanVendorScrollLeft, setCanVendorScrollRight);
  }, [checkScrollState]);

  const checkBrandScroll = useCallback(() => {
    checkScrollState(brandScrollRef.current, setCanBrandScrollLeft, setCanBrandScrollRight);
  }, [checkScrollState]);

  const nearbyStores = useMemo(() => {
    return [...vendors]
      .filter((v) => {
        const statusUpper = String(v.status || v.approval_status || '').toUpperCase();
        const approved =
          v.verified === true ||
          v.is_verified === true ||
          v.is_approved === true ||
          statusUpper === 'APPROVED';
        const isOnline = v.is_online !== false;
        return approved && isOnline;
      })
      .map((v) => {
        const vDist = getDistanceToVendor(v.id);
        const distanceKm =
          typeof vDist?.distanceKm === 'number' && Number.isFinite(vDist.distanceKm)
            ? vDist.distanceKm
            : Number.isFinite(Number(v.distance_km))
            ? Number(v.distance_km)
            : 9999;
        return { vendor: v, vDist, distanceKm };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [vendors, getDistanceToVendor, currentCoordinates]);

  const approvedStoreLookup = useMemo(() => {
    const map = new Map<string, (typeof nearbyStores)[number]['vendor']>();
    nearbyStores.forEach(({ vendor }) => {
      if (vendor.id) map.set(String(vendor.id), vendor);
      if (vendor.slug) map.set(String(vendor.slug), vendor);
      if (vendor.name) map.set(vendor.name.toLowerCase(), vendor);
    });
    return map;
  }, [nearbyStores]);

  const nearbyProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (!p || p.in_stock === false || (p.stock !== undefined && p.stock <= 0)) {
          return false;
        }
        const vKeyId = String(p.vendor?.slug || p.vendor?.id || '');
        const vKeyName = String(p.vendor?.name || '').toLowerCase();
        const storeNameKey = String(p.store_name || '').toLowerCase();
        const matchedVendor =
          approvedStoreLookup.get(vKeyId) ||
          (vKeyName ? approvedStoreLookup.get(vKeyName) : undefined) ||
          (storeNameKey ? approvedStoreLookup.get(storeNameKey) : undefined);

        if (vendors.length > 0 && !matchedVendor) {
          return false;
        }
        if (p.vendor?.is_online === false || p.vendor?.verified === false) {
          return false;
        }

        const dist = getDistanceToVendor(p);
        const maxRadius =
          matchedVendor?.max_local_delivery_km ??
          p.vendor?.max_local_delivery_km ??
          15.0;
        return dist.distanceKm <= maxRadius;
      })
      .map((p) => ({
        product: p,
        distanceKm: getDistanceToVendor(p).distanceKm,
      }))
      .sort((a, b) => {
        const distDiff = a.distanceKm - b.distanceKm;
        if (distDiff !== 0) return distDiff;
        return (b.product.order_count ?? 0) - (a.product.order_count ?? 0);
      })
      .map((item) => item.product);
  }, [products, vendors, approvedStoreLookup, getDistanceToVendor, currentCoordinates]);

  const filterApprovedInStock = useCallback(
    (list: Product[]) =>
      list.filter((p) => {
        if (!p || p.in_stock === false || (p.stock !== undefined && p.stock <= 0)) {
          return false;
        }
        if (p.vendor?.is_online === false || p.vendor?.verified === false) {
          return false;
        }
        if (vendors.length > 0) {
          const vKeyId = String(p.vendor?.slug || p.vendor?.id || '');
          const vKeyName = String(p.vendor?.name || '').toLowerCase();
          const storeNameKey = String(p.store_name || '').toLowerCase();
          return Boolean(
            approvedStoreLookup.get(vKeyId) ||
              (vKeyName ? approvedStoreLookup.get(vKeyName) : undefined) ||
              (storeNameKey ? approvedStoreLookup.get(storeNameKey) : undefined)
          );
        }
        return true;
      }),
    [vendors.length, approvedStoreLookup]
  );

  const trendingProducts = useMemo(
    () => filterApprovedInStock(sections.trending),
    [sections.trending, filterApprovedInStock]
  );

  const newArrivalsProducts = useMemo(
    () => filterApprovedInStock(sections.freshArrivals),
    [sections.freshArrivals, filterApprovedInStock]
  );

  const hotDealsProducts = useMemo(
    () => filterApprovedInStock(sections.topDeals),
    [sections.topDeals, filterApprovedInStock]
  );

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
  }, [checkVendorScroll, nearbyStores]);

  useEffect(() => {
    checkBrandScroll();
    const el = brandScrollRef.current;
    if (!el) return;

    el.addEventListener('scroll', checkBrandScroll, { passive: true });
    window.addEventListener('resize', checkBrandScroll);

    return () => {
      el.removeEventListener('scroll', checkBrandScroll);
      window.removeEventListener('resize', checkBrandScroll);
    };
  }, [checkBrandScroll, brands]);

  const handleHorizontalScroll = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'left' | 'right'
  ) => {
    const el = ref.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.75, 280);
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleAdClick = (ad: Advertisement) => {
    trackAdClick(Number(ad.db_id));
    const dest = ad.destination_url?.trim();
    if (!dest) return;
    if (isExternalHttpUrl(dest)) {
      window.location.href = dest;
    } else {
      navigate(dest);
    }
  };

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
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 shadow-2xs text-center space-y-2">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">No active products available</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Check back shortly or browse active categories once sellers publish items.
            </p>
          </div>
        </div>
      )}

      {/* 1. Nearby Stores Section */}
      {(loading || nearbyStores.length > 0) && (
        <section className="py-5 sm:py-7 bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors duration-200 select-none">
          <div className="w-full px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between w-full mb-4 sm:mb-5">
              <div className="w-full sm:w-auto min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 text-[11px] font-semibold mb-1.5 whitespace-nowrap">
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('home.hyperlocalBadge')}</span>
                </span>
                <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {t('home.nearbyVendorsTitle')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('home.nearbyVendorsSub')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
                <Link
                  to="/stores"
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#059669] hover:bg-[#047857] text-white transition-colors shadow-2xs whitespace-nowrap"
                >
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>Explore All Stores</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setVendorMapOpen(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-emerald-500/70 text-[#059669] dark:text-emerald-400 border border-slate-200/80 dark:border-slate-700 transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                  <span>{t('home.exploreMaps')}</span>
                </motion.button>
              </div>
            </div>

            <div className="relative group/vendor-carousel">
              {canVendorScrollLeft && (
                <button
                  type="button"
                  onClick={() => handleHorizontalScroll(vendorScrollRef, 'left')}
                  aria-label="Scroll vendors left"
                  className="hidden md:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#059669] dark:hover:text-emerald-400 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {canVendorScrollRight && (
                <button
                  type="button"
                  onClick={() => handleHorizontalScroll(vendorScrollRef, 'right')}
                  aria-label="Scroll vendors right"
                  className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#059669] dark:hover:text-emerald-400 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              <div
                ref={vendorScrollRef}
                className="flex items-stretch gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-3 pt-1 px-1 -mx-1"
              >
                {loading && nearbyStores.length === 0
                  ? Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={`store-skeleton-${idx}`}
                        className="w-[260px] sm:w-[280px] md:w-[300px] lg:w-[320px] shrink-0 snap-start p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 animate-pulse space-y-3"
                      >
                        <div className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800" />
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4" />
                            <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/2" />
                          </div>
                        </div>
                        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
                      </div>
                    ))
                  : nearbyStores.map(({ vendor, vDist }) => {
                      const vImgKey = `vendor-${vendor.id}`;
                      const vLogoKey = `vendor-logo-${vendor.id}`;
                      const coverSrc = resolveOptionalMediaUrl(
                        vendor.cover_image_url || vendor.image || vendor.logo_url
                      );
                      const logoSrc = resolveOptionalMediaUrl(vendor.logo_url || vendor.image);
                      const etaDisplay = vendor.delivery_time_mins || vDist.etaText || '10-15 mins';

                      return (
                        <motion.div
                          key={vendor.id}
                          whileHover={{ y: -3, transition: { duration: 0.18 } }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => navigate(`/stores/${vendor.slug || vendor.id}`)}
                          className="w-[260px] sm:w-[280px] md:w-[300px] lg:w-[320px] shrink-0 snap-start p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-emerald-300/80 dark:hover:border-emerald-500/70 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative h-32 rounded-xl overflow-hidden mb-3 bg-[#F8FAFC] dark:bg-slate-800 border border-slate-100 dark:border-slate-700/70">
                              {coverSrc && !brokenImages[vImgKey] ? (
                                <img
                                  src={coverSrc}
                                  alt={vendor.name}
                                  referrerPolicy="no-referrer"
                                  onError={() => markBrokenImage(vImgKey)}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
                                  <Store className="w-8 h-8 text-[#059669] dark:text-emerald-400" />
                                </div>
                              )}
                              <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-emerald-200 dark:border-emerald-700/80 text-[#059669] dark:text-emerald-400 text-[11px] font-bold shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#059669] dark:bg-emerald-400" />
                                <span>Online</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-3 mb-2.5">
                              {logoSrc && !brokenImages[vLogoKey] ? (
                                <img
                                  src={logoSrc}
                                  alt={vendor.name}
                                  referrerPolicy="no-referrer"
                                  onError={() => markBrokenImage(vLogoKey)}
                                  className="w-11 h-11 rounded-xl object-cover border border-slate-200/80 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-800"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 font-bold flex items-center justify-center shrink-0 text-sm">
                                  {(vendor.name || 'S').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#059669] dark:group-hover:text-emerald-400 transition-colors truncate tracking-tight">
                                  {vendor.name}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {vendor.location || vendor.area}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center flex-wrap gap-1.5 mb-2.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-[11px] font-semibold tabular-nums">
                                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                <span>{vendor.rating ?? 4.8}</span>
                              </span>
                              {vendor.verified && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 text-[11px] font-semibold">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Verified</span>
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                              <MapPin className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                              <span className="truncate">
                                {vDist.distanceText} · {etaDisplay}
                              </span>
                            </div>
                          </div>

                          {vendor.tags && vendor.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                              {vendor.tags.slice(0, 3).map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-semibold"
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
      )}

      {/* 2. Nearby Products Section */}
      <ProductSection
        title={t('home.nearbyProductsTitle')}
        subtitle={t('home.nearbyProductsSub')}
        products={nearbyProducts}
        loading={loading}
        viewAllLink="/search"
      />

      {!loading && !error && products.length > 0 && nearbyProducts.length === 0 && (
        <section className="py-5 sm:py-6">
          <div className="w-full px-4 sm:px-6 lg:px-10">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                  {t('home.nearbyProductsTitle')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  No active stores currently deliver to this pinned area. Update your delivery location to see nearby products.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-[#059669] border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-400 hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Change Delivery Location</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. Popular Categories Section (2-Row Horizontal Carousel) */}
      <ShopByCategorySection
        initialCategories={categories}
        initialLoading={loading}
      />

      {/* 4. Trending Products Section */}
      <ProductSection
        title={t('home.trendingTitle')}
        subtitle={t('home.trendingSub')}
        products={trendingProducts}
        loading={loading}
        viewAllLink="/search?ordering=popularity"
      />

      {/* Mid-page Dynamic Advertisements */}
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
                  <span className="relative z-10 hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#047857] font-bold text-xs shadow-sm shrink-0 dark:bg-[#111827]">
                    <span>Explore Offer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. New Arrivals Section */}
      <ProductSection
        title="New Arrivals"
        subtitle="Freshly added products from local neighbourhood stores"
        products={newArrivalsProducts}
        loading={loading}
        viewAllLink="/search?ordering=-created_at"
      />

      {/* Advertising Banner Section (Admin-Managed Between New Arrivals & Hot Deals) */}
      {arrivalsDealsAds.length > 0 && (
        <section
          aria-label="Storefront Advertising Banner"
          className="w-full px-4 sm:px-6 lg:px-10 py-4 bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors duration-200"
        >
          <div className={`grid grid-cols-1 ${arrivalsDealsAds.length > 1 ? 'md:grid-cols-2' : ''} gap-4`}>
            {arrivalsDealsAds.map((ad) => {
              const adKey = `ad-mid-deals-${ad.id}`;
              const titleText = language === 'ne' && ad.title_ne ? ad.title_ne : ad.title;
              const subText = language === 'ne' && ad.subtitle_ne ? ad.subtitle_ne : ad.subtitle;
              const imgUrl = resolveOptionalMediaUrl(ad.image_url);
              return (
                <motion.button
                  key={ad.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleAdClick(ad)}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#059669] border border-emerald-500/20 dark:border-slate-800 text-white text-left min-h-[168px] sm:min-h-[192px] flex items-center justify-between gap-4 p-5 sm:p-8 group cursor-pointer shadow-md"
                >
                  {imgUrl && !brokenImages[adKey] && (
                    <img
                      src={imgUrl}
                      alt={titleText}
                      referrerPolicy="no-referrer"
                      onError={() => markBrokenImage(adKey)}
                      className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/45 to-transparent pointer-events-none" />
                  <div className="relative z-10 max-w-xl">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-100 bg-white/15 backdrop-blur-xs border border-white/20 px-3 py-1 rounded-full mb-2.5">
                      <Megaphone className="w-3 h-3" />
                      <span>Sponsored Spotlight</span>
                    </span>
                    <h3 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white">
                      {titleText}
                    </h3>
                    {subText && (
                      <p className="text-xs sm:text-sm text-emerald-50/95 mt-1.5 line-clamp-2">
                        {subText}
                      </p>
                    )}
                  </div>
                  <span className="relative z-10 hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] text-[#047857] dark:text-emerald-300 font-bold text-xs shadow-sm shrink-0 border border-transparent dark:border-emerald-500/30">
                    <span>Explore Offer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Hot Deals Section */}
      <ProductSection
        title="Hot Deals"
        subtitle="Best discounts and neighbourhood savings available today"
        products={hotDealsProducts}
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
                  <div className="relative z-10 hidden sm:flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#047857] font-bold text-xs shadow-sm shrink-0 dark:bg-[#111827]">
                    <span>Shop Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. Top Brands Section */}
      {(loading || brands.length > 0) && (
        <section className="py-6 sm:py-8 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-slate-200/80 dark:border-slate-800 transition-colors duration-200 select-none">
          <div className="w-full px-4 sm:px-6 lg:px-10">
            <div className="flex items-center justify-between w-full gap-4 mb-4">
              <div>
                <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                  Top Brands
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Trusted brands stocked across Oyo Pasal partner stores
                </p>
              </div>
              <Link
                to="/search"
                className="text-xs sm:text-sm font-semibold text-[#059669] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="relative group/brand-carousel">
              {canBrandScrollLeft && (
                <button
                  type="button"
                  onClick={() => handleHorizontalScroll(brandScrollRef, 'left')}
                  aria-label="Scroll brands left"
                  className="hidden md:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#059669] dark:hover:text-emerald-400 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {canBrandScrollRight && (
                <button
                  type="button"
                  onClick={() => handleHorizontalScroll(brandScrollRef, 'right')}
                  aria-label="Scroll brands right"
                  className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#059669] dark:hover:text-emerald-400 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              <div
                ref={brandScrollRef}
                className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2 pt-1 px-1 -mx-1"
              >
                {loading && brands.length === 0
                  ? Array.from({ length: 6 }).map((_, idx) => (
                      <div
                        key={`brand-skeleton-${idx}`}
                        className="w-[152px] sm:w-[172px] shrink-0 p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 animate-pulse space-y-2.5"
                      >
                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 mx-auto" />
                        <div className="h-3.5 bg-slate-100 dark:bg-slate-800 rounded w-3/4 mx-auto" />
                      </div>
                    ))
                  : brands.map((brand) => {
                      const bLogo = resolveOptionalMediaUrl(brand.logo_url || brand.logo);
                      const bKey = `brand-${brand.id}`;
                      return (
                        <button
                          key={brand.id}
                          type="button"
                          onClick={() => navigate(`/search?search=${encodeURIComponent(brand.name)}`)}
                          className="w-[156px] sm:w-[176px] shrink-0 snap-start p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-emerald-300/80 dark:hover:border-emerald-500/70 hover:shadow-md transition-all cursor-pointer group flex flex-col items-center text-center gap-2"
                        >
                          <div className="w-14 h-14 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center overflow-hidden p-2">
                            {bLogo && !brokenImages[bKey] ? (
                              <img
                                src={bLogo}
                                alt={brand.name}
                                referrerPolicy="no-referrer"
                                onError={() => markBrokenImage(bKey)}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <Award className="w-6 h-6 text-[#059669] dark:text-emerald-400" />
                            )}
                          </div>
                          <div className="min-w-0 w-full">
                            <span className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#059669] dark:group-hover:text-emerald-400 truncate">
                              {brand.name}
                            </span>
                            {typeof brand.product_count === 'number' && (
                              <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-400 tabular-nums">
                                {brand.product_count} products
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Google Maps Nearby Vendors Explorer */}
      <VendorMapModal
        isOpen={vendorMapOpen}
        onClose={() => setVendorMapOpen(false)}
        vendors={nearbyStores.map((item) => item.vendor)}
        onSelectVendor={(vId) => {
          const v = vendors.find((vend) => vend.id === vId);
          navigate(`/stores/${v?.slug || vId}`);
        }}
      />
    </div>
  );
}

