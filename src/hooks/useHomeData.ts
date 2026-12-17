import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocationContext } from '../context/LocationContext';
import { categoryService, productService, vendorService } from '../services';
import { Advertisement, Category, Product, Vendor } from '../types';
import { extractResultsArray } from '../utils/safeArray';

export function useHomeData() {
  const { customerCoordinates } = useLocationContext();
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const custLat = customerCoordinates?.lat;
  const custLng = customerCoordinates?.lng;

  const loadHomeData = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const coordsParam =
      typeof custLat === 'number' && typeof custLng === 'number'
        ? { lat: custLat, lng: custLng }
        : undefined;

    try {
      setLoading(true);
      setError(null);
      const [prodResult, vendorResult, catResult, adResult] = await Promise.allSettled([
        productService.getProducts(
          { page_size: 50, ordering: 'popularity', ...(coordsParam || {}) },
          { signal: controller.signal }
        ),
        vendorService.getVendors({ signal: controller.signal }, coordsParam || null),
        categoryService.getCategories({ signal: controller.signal }),
        vendorService.getAdvertisements(undefined, { signal: controller.signal }),
      ]);

      if (controller.signal.aborted) return;

      const failures: string[] = [];

      if (prodResult.status === 'fulfilled') {
        setProducts(extractResultsArray<Product>(prodResult.value));
      } else if (prodResult.reason?.name !== 'AbortError') {
        failures.push(prodResult.reason?.message || 'Products failed to load');
      }

      if (vendorResult.status === 'fulfilled') {
        setVendors(extractResultsArray<Vendor>(vendorResult.value));
      } else if (vendorResult.reason?.name !== 'AbortError') {
        failures.push(vendorResult.reason?.message || 'Vendors failed to load');
      }

      if (catResult.status === 'fulfilled') {
        setCategories(extractResultsArray<Category>(catResult.value));
      } else if (catResult.reason?.name !== 'AbortError') {
        failures.push(catResult.reason?.message || 'Categories failed to load');
      }

      if (adResult.status === 'fulfilled') {
        setAdvertisements(extractResultsArray<Advertisement>(adResult.value));
      }

      if (failures.length >= 3) {
        setError(failures[0] || 'Unable to load storefront catalog from server.');
      } else if (prodResult.status === 'rejected' && prodResult.reason?.name !== 'AbortError') {
        setError(prodResult.reason?.message || 'Unable to load products.');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unable to load storefront data.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [custLat, custLng]);

  useEffect(() => {
    loadHomeData();

    const handleCategoriesUpdated = () => {
      categoryService.getCategories({ bypassCache: true }).then((res) => {
        setCategories(res.results || []);
      }).catch(() => {});
    };

    window.addEventListener('categories:updated', handleCategoriesUpdated);
    return () => {
      window.removeEventListener('categories:updated', handleCategoriesUpdated);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [loadHomeData]);

  const sections = useMemo(() => {
    const inStockProducts = products.filter(
      (p) => p && p.in_stock !== false && (p.stock === undefined || p.stock > 0)
    );
    const trendingSorted = [...inStockProducts].sort((a, b) => {
      const orderDiff = (b.order_count ?? 0) - (a.order_count ?? 0);
      if (orderDiff !== 0) return orderDiff;
      const aDate = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bDate = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bDate - aDate;
    });

    const newestSorted = [...inStockProducts].sort((a, b) => {
      const aDate = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bDate = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bDate - aDate;
    });

    const taggedTrending = trendingSorted.filter(
      (p) =>
        Boolean(p.is_trending) ||
        (Array.isArray(p.sections) && (p.sections.includes('trending') || p.sections.includes('best_sellers')))
    );
    const trendingFinal =
      taggedTrending.length >= 4
        ? taggedTrending
        : [
            ...taggedTrending,
            ...trendingSorted.filter((p) => !taggedTrending.some((t) => t.id === p.id)),
          ];

    const taggedFreshArrivals = newestSorted.filter(
      (p) =>
        p.is_new_arrival === true ||
        (Array.isArray(p.sections) && (p.sections.includes('new_arrivals') || p.sections.includes('fresh_arrivals')))
    );
    const freshArrivalsFinal =
      taggedFreshArrivals.length >= 4
        ? taggedFreshArrivals
        : [
            ...taggedFreshArrivals,
            ...newestSorted.filter((p) => !taggedFreshArrivals.some((t) => t.id === p.id)),
          ];

    const discountedPool = inStockProducts
      .filter((p) => {
        const discountPct = Number(p.discount_percentage || 0);
        const orig = Number(p.original_price || 0);
        const price = Number(p.price || 0);
        return (
          Boolean(p.is_hot_deal) ||
          (Array.isArray(p.sections) && (p.sections.includes('hot_deals') || p.sections.includes('top_deals'))) ||
          discountPct > 0 ||
          (orig > price && orig > 0)
        );
      })
      .sort((a, b) => {
        const aHot = a.is_hot_deal ? 1 : 0;
        const bHot = b.is_hot_deal ? 1 : 0;
        if (bHot !== aHot) return bHot - aHot;
        return (b.discount_percentage || 0) - (a.discount_percentage || 0);
      });

    return {
      trending: trendingFinal,
      bestSellers: inStockProducts.filter((p) => Array.isArray(p.sections) && p.sections.includes('best_sellers')),
      freshArrivals: freshArrivalsFinal,
      recommended: inStockProducts.filter((p) => Array.isArray(p.sections) && p.sections.includes('recommended')),
      dailyEssentials: inStockProducts.filter((p) => Array.isArray(p.sections) && p.sections.includes('daily_essentials')),
      topDeals: discountedPool,
    };
  }, [products]);

  const topAds = useMemo(
    () => advertisements.filter((a) => a.placement === 'homepage_top'),
    [advertisements]
  );
  const midAds = useMemo(
    () => advertisements.filter((a) => a.placement === 'homepage_mid'),
    [advertisements]
  );
  const arrivalsDealsAds = useMemo(
    () =>
      advertisements.filter(
        (a) => a.placement === 'homepage_between_arrivals_deals' && a.is_active !== false
      ),
    [advertisements]
  );
  const bottomAds = useMemo(
    () => advertisements.filter((a) => a.placement === 'homepage_bottom'),
    [advertisements]
  );

  const trackAdClick = useCallback((adId: number) => {
    vendorService.trackAdvertisementClick(adId).catch(() => {});
  }, []);

  return {
    products,
    vendors,
    categories,
    advertisements,
    sections,
    topAds,
    midAds,
    arrivalsDealsAds,
    bottomAds,
    loading,
    error,
    reload: loadHomeData,
    trackAdClick,
  };
}
