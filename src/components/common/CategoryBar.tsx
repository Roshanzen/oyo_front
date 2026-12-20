import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context';
import { categoryService, productService, vendorService } from '../../services';
import { Advertisement, Category, Product, Vendor } from '../../types';
import { translateCategoryName } from '../../i18n';
import { isEdibleCategoryDescriptor, resolveCategoryImageUrl, resolveMediaUrl, resolveOptionalMediaUrl } from '../../utils';
import {
  Apple,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Coffee,
  Cookie,
  HeartPulse,
  Home,
  Laptop,
  MapPin,
  Milk,
  Package,
  Palette,
  Scale,
  Shirt,
  Sparkles,
  Store,
  Wine,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  Apple,
  Milk,
  Package,
  Cookie,
  Coffee,
  Sparkles,
  Home,
  Zap,
  Shirt,
  HeartPulse,
  Wine,
  Scale,
  Palette,
  Laptop,
  Store,
  fashion: Shirt,
  food: Apple,
  liquor: Wine,
  scale: Scale,
  weighing: Scale,
  handicrafts: Palette,
  electronics: Zap,
};

interface MegaMenuStoreSummary {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  distanceLabel?: string;
}

interface MegaMenuPromoSlide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  targetUrl: string;
}

interface MegaMenuCategoryCacheEntry {
  products: Product[];
  stores: MegaMenuStoreSummary[];
  promos: MegaMenuPromoSlide[];
}

interface CollectionLinkItem {
  label: string;
  to: string;
}

interface CollectionColumn {
  heading: string;
  headingTo?: string;
  links: CollectionLinkItem[];
}

const HOVER_INTENT_DELAY_MS = 120;
const CLOSE_GRACE_DELAY_MS = 150;

function getStoreInitials(name: string): string {
  const words = (name || 'O').trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
  }
  return (name || 'O').slice(0, 2).toUpperCase();
}

export default function CategoryBar() {
  const { language, t, currentCoordinates, getDistanceToVendor, formatPrice } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [hoveredCat, setHoveredCat] = useState<Category | null>(null);
  const [mobileExpandedCatId, setMobileExpandedCatId] = useState<string | null>(null);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);
  const [menuCache, setMenuCache] = useState<Record<string, MegaMenuCategoryCacheEntry>>({});
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);
  const [promoIdx, setPromoIdx] = useState<number>(0);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const megaMenuRef = useRef<HTMLDivElement | null>(null);
  const hoverIntentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuCacheRef = useRef<Record<string, MegaMenuCategoryCacheEntry>>({});
  const inFlightSlugsRef = useRef<Set<string>>(new Set());
  const globalStoresRef = useRef<Vendor[] | null>(null);
  const globalAdsRef = useRef<Advertisement[] | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function fetchCategories(bypassCache = false) {
      try {
        setLoading(true);
        const res = await categoryService.getCategories(bypassCache ? { bypassCache: true } : undefined);
        const list = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
        setCategories(list);
      } catch (err) {
        console.error('Failed to load categories', err);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories(false);

    const handleCategoriesUpdated = () => {
      fetchCategories(true);
    };
    window.addEventListener('categories:updated', handleCategoriesUpdated);
    return () => {
      window.removeEventListener('categories:updated', handleCategoriesUpdated);
      if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Close Mega-Menu on Escape anywhere in document
  useEffect(() => {
    if (!hoveredCat) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHoveredCat(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hoveredCat]);

  // Clear location-sensitive distance cache when customer location changes
  useEffect(() => {
    menuCacheRef.current = {};
    setMenuCache({});
    globalStoresRef.current = null;
  }, [currentCoordinates?.lat, currentCoordinates?.lng]);

  const currentPath = location.pathname;

  const displayCategories = useMemo(() => {
    if (!Array.isArray(categories)) return [];
    const seenNames = new Set<string>();
    const uniqueCategories: Category[] = [];

    for (const cat of categories) {
      if (!cat) continue;
      const rawName = typeof cat.name === 'string' ? cat.name : '';
      const normalized = rawName.trim().toLowerCase();

      if (normalized) {
        if (!seenNames.has(normalized)) {
          seenNames.add(normalized);
          uniqueCategories.push(cat);
        }
      } else if (cat.id) {
        uniqueCategories.push(cat);
      }
    }

    uniqueCategories.sort((a, b) => {
      const aEdible = isEdibleCategoryDescriptor(a) ? 1 : 0;
      const bEdible = isEdibleCategoryDescriptor(b) ? 1 : 0;
      return bEdible - aEdible;
    });

    return uniqueCategories;
  }, [categories]);

  const updateScrollIndicator = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollIndicator();
    window.addEventListener('resize', updateScrollIndicator);
    return () => window.removeEventListener('resize', updateScrollIndicator);
  }, [displayCategories.length, loading]);

  const handleScrollRight = () => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: 260, behavior: 'smooth' });
  };

  const resolveIcon = (cat: Category) => {
    if (cat.icon && ICON_MAP[cat.icon]) return ICON_MAP[cat.icon];
    const slugLower = (cat.slug || '').toLowerCase();
    for (const [key, icon] of Object.entries(ICON_MAP)) {
      if (slugLower.includes(key)) return icon;
    }
    return Package;
  };

  const loadCategoryPreview = useCallback(
    async (cat: Category) => {
      const slug = cat.slug || String(cat.id);
      if (!slug || menuCacheRef.current[slug] || inFlightSlugsRef.current.has(slug)) {
        return;
      }

      inFlightSlugsRef.current.add(slug);
      setLoadingSlug((prev) => prev || slug);
      try {
        const coords = currentCoordinates
          ? { lat: currentCoordinates.lat, lng: currentCoordinates.lng }
          : {};

        const [productsRes, vendorsList, adsList] = await Promise.all([
          productService.getProducts({ category: slug, page_size: 4, ...coords }),
          globalStoresRef.current
            ? Promise.resolve(globalStoresRef.current)
            : vendorService
                .getVendors(undefined, currentCoordinates)
                .then((res) => {
                  const arr = Array.isArray(res?.results) ? res.results : [];
                  globalStoresRef.current = arr;
                  return arr;
                })
                .catch(() => [] as Vendor[]),
          globalAdsRef.current
            ? Promise.resolve(globalAdsRef.current)
            : vendorService
                .getAdvertisements()
                .then((res) => {
                  const arr = Array.isArray(res?.results) ? res.results : [];
                  globalAdsRef.current = arr;
                  return arr;
                })
                .catch(() => [] as Advertisement[]),
        ]);

        const products = (Array.isArray(productsRes?.results) ? productsRes.results : []).slice(0, 4);

        const storeLogoLookup = new Map<string, string>();
        for (const v of vendorsList) {
          const vLogo = resolveOptionalMediaUrl(v.logo_url || v.image || '') || undefined;
          if (!vLogo) continue;
          if (v.id) storeLogoLookup.set(String(v.id), vLogo);
          if (v.slug) storeLogoLookup.set(String(v.slug), vLogo);
          if (v.name) storeLogoLookup.set(v.name.toLowerCase(), vLogo);
        }

        const storeMap = new Map<string, MegaMenuStoreSummary>();
        for (const p of products) {
          if (p?.vendor && (p.vendor.id || p.vendor.name)) {
            const key = String(p.vendor.slug || p.vendor.id || p.vendor.name);
            if (!storeMap.has(key)) {
              const dist = getDistanceToVendor(p);
              const matchedLogo =
                storeLogoLookup.get(String(p.vendor.slug || '')) ||
                storeLogoLookup.get(String(p.vendor.id || '')) ||
                storeLogoLookup.get((p.vendor.name || '').toLowerCase());
              storeMap.set(key, {
                id: String(p.vendor.id || key),
                slug: String(p.vendor.slug || p.vendor.id || ''),
                name: p.vendor.name || p.store_name || 'Partner Store',
                logoUrl: matchedLogo,
                distanceLabel: dist?.distanceLabel || undefined,
              });
            }
          }
        }

        const catNameLower = (cat.name || '').toLowerCase();
        const catSlugLower = slug.toLowerCase();
        const matchingVendors = vendorsList.filter((v) => {
          const hay = [
            v.description || '',
            ...(Array.isArray(v.tags) ? v.tags : []),
          ]
            .join(' ')
            .toLowerCase();
          return hay && ((catNameLower && hay.includes(catNameLower)) || hay.includes(catSlugLower));
        });
        const vendorPool = matchingVendors.length > 0 ? matchingVendors : vendorsList;
        for (const v of vendorPool) {
          if (storeMap.size >= 4) break;
          const key = String(v.slug || v.id || v.name);
          if (!key || storeMap.has(key)) continue;
          const dist = getDistanceToVendor(v);
          storeMap.set(key, {
            id: String(v.id || key),
            slug: String(v.slug || v.id || ''),
            name: v.name || 'Partner Store',
            logoUrl: resolveOptionalMediaUrl(v.logo_url || v.image || '') || undefined,
            distanceLabel: dist?.distanceLabel || undefined,
          });
        }

        const promoSlides: MegaMenuPromoSlide[] = [];
        const matchedAds = adsList.filter((ad) => {
          if (ad?.is_active === false) return false;
          const hay = `${ad.title || ''} ${ad.subtitle || ''} ${ad.destination_url || ''}`.toLowerCase();
          return hay.includes(catSlugLower) || (catNameLower && hay.includes(catNameLower));
        });
        for (const ad of matchedAds.slice(0, 2)) {
          const img = resolveOptionalMediaUrl(ad.image_url);
          if (img) {
            promoSlides.push({
              id: `ad-${ad.id}`,
              title: ad.title || `${cat.name} Featured`,
              subtitle: ad.subtitle || ad.offer_text || 'Limited time local deals',
              badge: ad.badge || 'Featured',
              imageUrl: img,
              targetUrl: ad.destination_url || `/category/${slug}`,
            });
          }
        }

        const catHeroImg = resolveCategoryImageUrl(cat);
        if (catHeroImg) {
          promoSlides.push({
            id: `cat-${cat.id}`,
            title: `${translateCategoryName(slug, cat.name, language)} Picks`,
            subtitle: cat.description || 'Delivered fresh from nearby OyoPasal partner stores',
            badge: isEdibleCategoryDescriptor(cat) ? 'Fresh Local' : 'Top Collection',
            imageUrl: catHeroImg,
            targetUrl: `/category/${slug}`,
          });
        }

        for (const p of products.slice(0, 2)) {
          const rawImg = p.image_url || p.gallery?.[0] || p.gallery_items?.[0]?.image_url || '';
          const pImg = resolveOptionalMediaUrl(rawImg);
          const displayPrice = Number(p.discounted_price ?? p.price ?? p.selling_price ?? p.original_price ?? 0);
          if (pImg && promoSlides.length < 3) {
            promoSlides.push({
              id: `prod-promo-${p.id}`,
              title: p.name,
              subtitle: `${formatPrice(displayPrice)} · ${p.vendor?.name || 'Local Store'}`,
              badge: 'Trending Now',
              imageUrl: pImg,
              targetUrl: `/product/${p.slug || p.id}`,
            });
          }
        }

        const entry: MegaMenuCategoryCacheEntry = {
          products,
          stores: Array.from(storeMap.values()).slice(0, 4),
          promos: promoSlides,
        };
        menuCacheRef.current = { ...menuCacheRef.current, [slug]: entry };
        setMenuCache((prev) => ({ ...prev, [slug]: entry }));
      } catch (err) {
        console.error('MegaMenu preview fetch failed:', err);
      } finally {
        inFlightSlugsRef.current.delete(slug);
        setLoadingSlug((prev) => (prev === slug ? null : prev));
      }
    },
    [currentCoordinates, formatPrice, getDistanceToVendor, language]
  );

  const activateMegaMenu = useCallback(
    (cat: Category) => {
      setHoveredCat(cat);
      setPromoIdx(0);
      void loadCategoryPreview(cat);
    },
    [loadCategoryPreview]
  );

  const openMegaMenu = (cat: Category, immediate = false) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);

    if (immediate) {
      activateMegaMenu(cat);
      return;
    }

    hoverIntentTimerRef.current = setTimeout(() => {
      activateMegaMenu(cat);
    }, HOVER_INTENT_DELAY_MS);
  };

  const scheduleCloseMegaMenu = () => {
    if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setHoveredCat(null);
    }, CLOSE_GRACE_DELAY_MS);
  };

  const cancelCloseMegaMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  };

  const closeAllMenus = () => {
    if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setHoveredCat(null);
    setMobileExpandedCatId(null);
  };

  const buildSubcategoryColumns = (cat: Category): CollectionColumn[] => {
    const subs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
    const catName = translateCategoryName(cat.slug, cat.name, language);
    if (subs.length > 0) {
      const grouped: Category[][] = [[], [], []];
      subs.forEach((sub, idx) => {
        grouped[idx % 3].push(sub);
      });
      return grouped
        .filter((col) => col.length > 0)
        .map((col, colIdx) => {
          const first = col[0];
          const singleSubWithChildren =
            col.length === 1 && Array.isArray(first.subcategories) && first.subcategories.length > 0;
          if (singleSubWithChildren) {
            return {
              heading: translateCategoryName(first.slug, first.name, language),
              headingTo: `/category/${first.slug}`,
              links: first.subcategories!.map((child) => ({
                label: translateCategoryName(child.slug, child.name, language),
                to: `/category/${child.slug}`,
              })),
            };
          }
          return {
            heading: colIdx === 0 ? `${catName} Categories` : colIdx === 1 ? 'More Collections' : 'Explore More',
            links: col.flatMap((sub) => {
              const items: CollectionLinkItem[] = [
                {
                  label: translateCategoryName(sub.slug, sub.name, language),
                  to: `/category/${sub.slug}`,
                },
              ];
              if (Array.isArray(sub.subcategories)) {
                sub.subcategories.slice(0, 3).forEach((child) => {
                  items.push({
                    label: `  • ${translateCategoryName(child.slug, child.name, language)}`,
                    to: `/category/${child.slug}`,
                  });
                });
              }
              return items;
            }),
          };
        });
    }

    // Smart fallback collection columns when category has no nested subcategories yet
    return [
      {
        heading: 'Collections',
        headingTo: `/category/${cat.slug}`,
        links: [
          { label: `Popular ${catName}`, to: `/category/${cat.slug}?ordering=popularity` },
          { label: 'New Arrivals', to: `/category/${cat.slug}?section=new_arrivals` },
          { label: 'Hot Deals', to: `/category/${cat.slug}?section=hot_deals` },
          { label: `All ${catName}`, to: `/category/${cat.slug}` },
        ],
      },
      {
        heading: 'Shop by Budget',
        links: [
          { label: 'Under Rs. 500', to: `/search?category=${encodeURIComponent(cat.slug)}&max_price=500` },
          { label: 'Under Rs. 1,000', to: `/search?category=${encodeURIComponent(cat.slug)}&max_price=1000` },
          { label: 'Under Rs. 2,500', to: `/search?category=${encodeURIComponent(cat.slug)}&max_price=2500` },
          { label: 'Lowest Price First', to: `/category/${cat.slug}?ordering=price` },
        ],
      },
      {
        heading: 'Quick Filters',
        links: [
          { label: 'Express Local Delivery', to: `/category/${cat.slug}?section=nearby` },
          { label: 'Trending Right Now', to: `/category/${cat.slug}?section=trending` },
          { label: 'In-Stock Nearby', to: `/category/${cat.slug}` },
        ],
      },
    ];
  };

  const activeCacheData = hoveredCat ? menuCache[hoveredCat.slug || String(hoveredCat.id)] : undefined;
  const activePromos = activeCacheData?.promos || [];
  const activePromoSlide = activePromos[promoIdx % Math.max(1, activePromos.length)] || null;
  const featuredStore = activeCacheData?.stores?.[0] || null;
  const isMenuFetching = Boolean(hoveredCat && loadingSlug === (hoveredCat.slug || String(hoveredCat.id)) && !activeCacheData);

  return (
    <nav
      aria-label="Category Navigation"
      onMouseLeave={scheduleCloseMegaMenu}
      className="relative w-full bg-white/95 dark:bg-[#0B1220]/95 border-t border-slate-200/70 dark:border-slate-800/80 transition-colors duration-200 select-none"
    >
      <div className="relative w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center gap-2">
        <div
          ref={scrollRef}
          onScroll={updateScrollIndicator}
          className="relative flex-1 flex items-center justify-start gap-2 overflow-x-auto no-scrollbar pr-2"
        >
          {/* Fixed Left "All Stores" Pill (scrolling categories pass cleanly behind this z-20 pill) */}
          <div className="sticky left-0 z-20 flex items-center pr-2 bg-white dark:bg-[#0B1220] shrink-0">
            <button
              type="button"
              onClick={() => {
                closeAllMenus();
                navigate('/stores');
              }}
              onMouseEnter={() => {
                if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
                setHoveredCat(null);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 shrink-0 transition-all duration-200 cursor-pointer border border-transparent ${
                currentPath === '/stores' || currentPath === '/'
                  ? 'bg-[#059669] text-white shadow-xs'
                  : 'bg-slate-100/90 text-slate-700 hover:border-emerald-300 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-emerald-500/60 hover:text-slate-900 dark:hover:text-white'
              }`}
              aria-current={currentPath === '/stores' ? 'page' : undefined}
            >
              <Store
                className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                  currentPath === '/stores' || currentPath === '/' ? 'text-white' : 'text-[#059669] dark:text-emerald-400'
                }`}
              />
              <span>{t('catbar.allStores') || 'All Stores'}</span>
            </button>
            <div className="w-2 h-full bg-gradient-to-r from-white dark:from-[#0B1220] to-transparent pointer-events-none" />
          </div>

          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 w-24 sm:w-28 bg-slate-200/70 rounded-full animate-pulse shrink-0 dark:bg-slate-800"
              />
            ))
          ) : (
            (displayCategories || []).map((cat) => {
              const IconComp = resolveIcon(cat);
              const isActive =
                currentPath === `/category/${cat.slug}` ||
                currentPath === `/categories/${cat.slug}` ||
                currentPath === `/departments/${cat.slug}`;
              const hasSubcategories = Array.isArray(cat.subcategories) && cat.subcategories.length > 0;
              const isExpandedOnDesktop = hoveredCat?.id === cat.id;
              const isExpandedOnMobile = mobileExpandedCatId === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={isExpandedOnDesktop || isExpandedOnMobile}
                  onMouseEnter={() => {
                    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
                      openMegaMenu(cat);
                    }
                  }}
                  onFocus={() => {
                    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
                      openMegaMenu(cat, true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      closeAllMenus();
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      openMegaMenu(cat, true);
                      setTimeout(() => {
                        const firstLink = megaMenuRef.current?.querySelector('a');
                        (firstLink as HTMLElement | null)?.focus();
                      }, 10);
                    }
                  }}
                  onClick={() => {
                    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
                    if (isMobileViewport && hasSubcategories) {
                      setMobileExpandedCatId((prev) => (prev === cat.id ? null : cat.id));
                      return;
                    }
                    closeAllMenus();
                    navigate(`/category/${cat.slug}`);
                  }}
                  className={`relative z-10 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 shrink-0 transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? 'bg-[#059669] text-white border-emerald-500 shadow-xs'
                      : isExpandedOnDesktop || isExpandedOnMobile
                      ? 'bg-emerald-500/15 text-[#059669] dark:text-emerald-400 border-emerald-500/40'
                      : 'bg-slate-100/90 text-slate-700 border-transparent hover:border-emerald-300 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-emerald-500/40 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <IconComp
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-[#059669] dark:text-emerald-400'
                    }`}
                  />
                  <span className="whitespace-nowrap">
                    {translateCategoryName(cat.slug, cat.name, language)}
                  </span>
                  {isEdibleCategoryDescriptor(cat) && !isActive && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold leading-none shrink-0 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400">
                      Fresh
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-75 shrink-0 transition-transform duration-150 ${
                      isExpandedOnDesktop || isExpandedOnMobile ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Right Scroll Chevron (>) Button */}
        <button
          type="button"
          onClick={handleScrollRight}
          aria-label="Scroll categories right"
          data-testid="category-bar-scroll-right"
          className={`shrink-0 z-20 w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] flex items-center justify-center shadow-2xs transition-all cursor-pointer ${
            canScrollRight ? 'opacity-100' : 'opacity-50'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Full-Width 12-Column Rich Dark Mega-Menu Dropdown (Desktop Hover) */}
      {hoveredCat && (
        <div
          ref={megaMenuRef}
          onMouseEnter={cancelCloseMegaMenu}
          onMouseLeave={scheduleCloseMegaMenu}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              closeAllMenus();
            }
          }}
          data-testid="category-mega-menu"
          className="hidden md:block absolute left-0 right-0 top-full z-50 bg-slate-900/98 backdrop-blur-md border-b border-slate-800 shadow-2xl text-slate-100 transition-all duration-150"
        >
          <div className="max-w-7xl mx-auto p-6 grid grid-cols-12 gap-6">
            {/* Left Area (8 cols): Subcategory Columns + Featured Outlet & Products */}
            <div className="col-span-12 lg:col-span-8 flex flex-col justify-between gap-5">
              {/* Top: Up to 3 Subcategory / Collection Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {buildSubcategoryColumns(hoveredCat).map((col, colIdx) => (
                  <div key={colIdx} className="space-y-2.5">
                    {col.headingTo ? (
                      <Link
                        to={col.headingTo}
                        onClick={closeAllMenus}
                        className="block text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        {col.heading}
                      </Link>
                    ) : (
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {col.heading}
                      </div>
                    )}
                    <ul className="space-y-1.5">
                      {col.links.map((item, idx) => (
                        <li key={`${item.to}-${idx}`}>
                          <Link
                            to={item.to}
                            onClick={closeAllMenus}
                            className="block text-xs sm:text-[13px] font-medium text-slate-300 hover:text-emerald-400 transition-colors truncate"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Bottom: FEATURED OUTLET & PRODUCTS */}
              <div className="border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>FEATURED OUTLET &amp; PRODUCTS</span>
                  </span>
                  <Link
                    to={`/category/${hoveredCat.slug}`}
                    onClick={closeAllMenus}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <span>Explore All</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {isMenuFetching ? (
                  <div className="grid grid-cols-5 gap-3">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-32 rounded-xl bg-slate-800/80 border border-slate-800 animate-pulse"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {/* Featured Mini-Store Card */}
                    {featuredStore ? (
                      <Link
                        to={featuredStore.slug ? `/stores/${featuredStore.slug}` : `/category/${hoveredCat.slug}`}
                        onClick={closeAllMenus}
                        className="col-span-2 sm:col-span-1 rounded-xl bg-emerald-950/40 border border-emerald-500/30 hover:border-emerald-400/70 p-3 flex flex-col justify-between gap-2 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5">
                          {featuredStore.logoUrl ? (
                            <img
                              src={featuredStore.logoUrl}
                              alt={featuredStore.name}
                              className="w-9 h-9 rounded-lg object-cover border border-emerald-500/30 shrink-0 bg-slate-900"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 text-xs font-bold shrink-0">
                              {getStoreInitials(featuredStore.name)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                              Featured Outlet
                            </span>
                            <span className="block text-xs font-semibold text-white truncate group-hover:text-emerald-300">
                              {featuredStore.name}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>{featuredStore.distanceLabel || 'Express Local'}</span>
                          <ArrowRight className="w-3 h-3 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </Link>
                    ) : (
                      <Link
                        to={`/category/${hoveredCat.slug}`}
                        onClick={closeAllMenus}
                        className="col-span-2 sm:col-span-1 rounded-xl bg-slate-800/70 border border-slate-700/80 hover:border-emerald-500/50 p-3 flex flex-col justify-between gap-2 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">Local Partners</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">Browse all sellers</div>
                        </div>
                      </Link>
                    )}

                    {/* 3-4 Compact Product Mini-Cards */}
                    {(activeCacheData?.products || []).slice(0, 4).map((prod) => {
                      const imgSrc = resolveMediaUrl(
                        prod.image_url || prod.gallery?.[0] || prod.gallery_items?.[0]?.image_url || ''
                      );
                      const prodPrice = Number(
                        prod.discounted_price ?? prod.price ?? prod.selling_price ?? prod.original_price ?? 0
                      );
                      const dist = getDistanceToVendor(prod);
                      return (
                        <Link
                          key={prod.id}
                          to={`/product/${prod.slug || prod.id}`}
                          onClick={closeAllMenus}
                          className="rounded-xl bg-[#111827] border border-slate-800 hover:border-emerald-500/50 p-2 flex flex-col gap-2 transition-colors group"
                        >
                          <div className="w-full h-20 rounded-lg overflow-hidden bg-slate-800/90 flex items-center justify-center shrink-0">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={prod.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-500" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1 flex flex-col justify-between gap-1">
                            <div className="text-xs font-semibold text-slate-100 line-clamp-1 group-hover:text-emerald-400 transition-colors">
                              {prod.name}
                            </div>
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-bold text-emerald-400 tabular-nums">
                                {formatPrice(prodPrice)}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 truncate">
                                <MapPin className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                                <span className="truncate">{dist?.etaLabel || '15 mins'}</span>
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}

                    {(!activeCacheData || activeCacheData.products.length === 0) && (
                      <div className="col-span-4 rounded-xl bg-[#111827]/70 border border-slate-800 p-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-slate-200">
                            Explore {translateCategoryName(hoveredCat.slug, hoveredCat.name, language)}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            View all available local items and verified partner prices.
                          </div>
                        </div>
                        <Link
                          to={`/category/${hoveredCat.slug}`}
                          onClick={closeAllMenus}
                          className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#10B981] text-white text-xs font-semibold shrink-0 transition-colors"
                        >
                          Shop Category
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar (4 cols): Category Promo Banner + TOP STORES */}
            <div className="col-span-12 lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-800 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between gap-5">
              {/* Top: Category Promo Banner */}
              <div className="relative h-44 rounded-xl overflow-hidden bg-[#111827] border border-slate-800 group">
                {activePromoSlide ? (
                  <Link
                    to={activePromoSlide.targetUrl}
                    onClick={closeAllMenus}
                    className="block w-full h-full relative"
                  >
                    <img
                      src={activePromoSlide.imageUrl}
                      alt={activePromoSlide.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wide mb-1">
                        {activePromoSlide.badge}
                      </span>
                      <div className="text-sm font-bold text-white line-clamp-1">
                        {activePromoSlide.title}
                      </div>
                      <div className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
                        {activePromoSlide.subtitle}
                      </div>
                    </div>
                  </Link>
                ) : (
                  <Link
                    to={`/category/${hoveredCat.slug}`}
                    onClick={closeAllMenus}
                    className="w-full h-full p-4 bg-gradient-to-br from-emerald-950/80 via-[#111827] to-slate-900 flex flex-col justify-between"
                  >
                    <span className="self-start px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                      Local Showcase
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {translateCategoryName(hoveredCat.slug, hoveredCat.name, language)} Deals
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Fresh arrivals &amp; verified nearby sellers
                      </div>
                    </div>
                  </Link>
                )}

                {activePromos.length > 1 && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/70 backdrop-blur-xs px-2 py-1 rounded-full border border-slate-700/70">
                    {activePromos.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Promo slide ${idx + 1}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setPromoIdx(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          promoIdx % activePromos.length === idx
                            ? 'w-4 bg-emerald-400'
                            : 'w-1.5 bg-slate-400/60 hover:bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom: TOP STORES */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  TOP STORES
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(activeCacheData?.stores || []).slice(0, 4).map((st) => (
                    <Link
                      key={st.id}
                      to={st.slug ? `/stores/${st.slug}` : `/category/${hoveredCat.slug}`}
                      onClick={closeAllMenus}
                      className="rounded-xl bg-[#111827] border border-slate-800 hover:border-emerald-500/40 p-2 flex items-center gap-2 transition-colors group"
                    >
                      {st.logoUrl ? (
                        <img
                          src={st.logoUrl}
                          alt={st.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-900"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-[11px] font-bold shrink-0">
                          {getStoreInitials(st.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-200 truncate group-hover:text-emerald-400 transition-colors">
                          {st.name}
                        </div>
                        {st.distanceLabel && (
                          <div className="text-[10px] text-slate-400 truncate">
                            {st.distanceLabel}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}

                  {(!activeCacheData || activeCacheData.stores.length === 0) && (
                    <Link
                      to="/stores"
                      onClick={closeAllMenus}
                      className="col-span-2 rounded-xl bg-[#111827] border border-slate-800 hover:border-emerald-500/40 p-2.5 flex items-center justify-between text-xs font-medium text-slate-300 hover:text-emerald-400 transition-colors"
                    >
                      <span>Browse All Partner Stores</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Click/Tap Expandable Subcategory Accordion Drawer */}
      {mobileExpandedCatId && (() => {
        const activeMobileCat = displayCategories.find((c) => c.id === mobileExpandedCatId);
        const mobileSubs = Array.isArray(activeMobileCat?.subcategories) ? activeMobileCat!.subcategories! : [];
        if (!activeMobileCat || mobileSubs.length === 0) return null;
        return (
          <div
            data-testid="mobile-category-accordion"
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-[#0B1220] px-4 py-3 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                {translateCategoryName(activeMobileCat.slug, activeMobileCat.name, language)}
              </span>
              <Link
                to={`/category/${activeMobileCat.slug}`}
                onClick={() => setMobileExpandedCatId(null)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669] dark:text-emerald-400"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2">
              {mobileSubs.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-2.5"
                >
                  <Link
                    to={`/category/${sub.slug}`}
                    onClick={() => setMobileExpandedCatId(null)}
                    className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100"
                  >
                    <span>{translateCategoryName(sub.slug, sub.name, language)}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                  {Array.isArray(sub.subcategories) && sub.subcategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {sub.subcategories.map((child) => (
                        <Link
                          key={child.id}
                          to={`/category/${child.slug}`}
                          onClick={() => setMobileExpandedCatId(null)}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                        >
                          {translateCategoryName(child.slug, child.name, language)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </nav>
  );
}
