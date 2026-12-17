import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ProductCard from '../../components/common/ProductCard';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { SkeletonCard } from '../../components/loaders/SkeletonCard';
import { Sparkles, Folder, Layers, ArrowLeft, Package, Apple, Clock, Leaf, MapPin, Star, Store, Utensils } from 'lucide-react';
import { useApp } from '../../context';
import { useCategoryCatalog } from '../../hooks';
import { translateCategoryName, translateCategoryDescription } from '../../i18n';
import { Category } from '../../types';
import { isEdibleCategoryDescriptor, resolveCategoryImageUrl } from '../../utils';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { t, language, vendors, getDistanceToVendor, activeCustomerLocation, currentAddress } = useApp();

  const {
    categories,
    currentCategory,
    parentCategory,
    products,
    loading,
    error,
    reload: loadData,
  } = useCategoryCatalog(slug);

  const [brokenCatImgs, setBrokenCatImgs] = useState<Record<string, boolean>>({});
  const [activeSubcategorySlug, setActiveSubcategorySlug] = useState<string | null>(null);
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('best_match');
  const [edibleGroupTab, setEdibleGroupTab] = useState<'all' | 'fresh' | 'retail'>('all');
  const [freshQuickFilter, setFreshQuickFilter] = useState<
    'all' | 'organic' | 'veg' | 'farm_fresh' | 'under_30' | 'hot_deals'
  >('all');

  // If no slug is provided, we are on /categories (view all departments/categories)
  const isBrowseAll = !slug;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // Resolve effective category & subcategories
  const effectiveCategory = parentCategory || currentCategory;
  const isActiveEdible = Boolean(
    effectiveCategory && isEdibleCategoryDescriptor(effectiveCategory)
  );
  const subcategories: Category[] = useMemo(() => {
    if (!effectiveCategory) return [];
    return (effectiveCategory.subcategories || []).filter((s) => s.is_active !== false);
  }, [effectiveCategory]);

  const edibleCategories = useMemo(
    () => categories.filter((c) => isEdibleCategoryDescriptor(c)),
    [categories]
  );
  const retailCategories = useMemo(
    () => categories.filter((c) => !isEdibleCategoryDescriptor(c)),
    [categories]
  );

  const nearbyFreshStores = useMemo(() => {
    if (!isActiveEdible) return [];
    const seenSlugs = new Set<string>();
    const list: Array<{
      id: string;
      slug: string;
      name: string;
      isOnline: boolean;
      distanceLabel: string;
      etaLabel: string;
      distNum: number;
      rating: number;
    }> = [];

    for (const p of products) {
      const stSlug = String(p.store_slug || p.vendor?.slug || p.vendor?.id || '');
      if (!stSlug || seenSlugs.has(stSlug)) continue;
      seenSlugs.add(stSlug);
      const dist = getDistanceToVendor(p);
      list.push({
        id: String(p.vendor?.id || stSlug),
        slug: stSlug,
        name: p.store_name || p.vendor?.name || 'Local Fresh Kitchen',
        isOnline: p.vendor?.is_online !== false,
        distanceLabel: dist.distanceLabel,
        etaLabel: dist.etaLabel,
        distNum: dist.distanceKm ?? 9999,
        rating: p.vendor?.rating ?? p.rating ?? 4.8,
      });
    }

    if (list.length === 0) {
      for (const v of vendors.slice(0, 6)) {
        if (!v || seenSlugs.has(v.slug || v.id)) continue;
        seenSlugs.add(v.slug || v.id);
        const dist = getDistanceToVendor(v);
        list.push({
          id: v.id,
          slug: v.slug || v.id,
          name: v.name,
          isOnline: v.is_online !== false,
          distanceLabel: dist.distanceLabel,
          etaLabel: dist.etaLabel,
          distNum: dist.distanceKm ?? 9999,
          rating: v.rating ?? 4.8,
        });
      }
    }

    return list.sort((a, b) => a.distNum - b.distNum).slice(0, 8);
  }, [isActiveEdible, products, vendors, getDistanceToVendor]);

  const activeCustomerLocationLabel =
    activeCustomerLocation?.label ||
    (currentAddress ? `${currentAddress.area || currentAddress.title}` : 'Your Location');
  const expressEtaSample = nearbyFreshStores[0]?.etaLabel || '18–26 mins';

  const hasSubcategories = subcategories.length > 0;

  // Sync active subcategory when slug changes
  useEffect(() => {
    if (parentCategory && currentCategory) {
      setActiveSubcategorySlug(currentCategory.slug);
    } else {
      setActiveSubcategorySlug(null);
    }
  }, [slug, parentCategory, currentCategory]);

  const activeSubcategory = useMemo(() => {
    if (!activeSubcategorySlug) return null;
    return subcategories.find((s) => s.slug === activeSubcategorySlug) || null;
  }, [activeSubcategorySlug, subcategories]);

  const categoryTitle = useMemo(() => {
    if (!effectiveCategory) return t('cat.fallbackTitle') || 'Products';
    return translateCategoryName(effectiveCategory.slug, effectiveCategory.name, language);
  }, [effectiveCategory, language, t]);

  const categoryDesc = useMemo(() => {
    if (!effectiveCategory) return 'Explore top-rated items from verified local stores near you.';
    return (
      translateCategoryDescription(effectiveCategory.slug, effectiveCategory.description, language) ||
      'Explore top-rated items from verified local stores near you.'
    );
  }, [effectiveCategory, language]);

  // Reset fresh quick filter on slug switch
  useEffect(() => {
    setFreshQuickFilter('all');
  }, [slug]);

  // Filter & Sort Products
  const finalFilteredProducts = useMemo(() => {
    let list = Array.isArray(products) ? [...products] : [];

    // 1. Subcategory filtering
    if (activeSubcategorySlug) {
      list = list.filter((p) => {
        const catSlug = p.category?.slug || p.category_slug;
        const catId = p.category?.id;
        return (
          catSlug === activeSubcategorySlug ||
          (activeSubcategory && catId === activeSubcategory.id)
        );
      });
    }

    // 1b. Edible / Fresh quick filters
    if (isActiveEdible && freshQuickFilter !== 'all') {
      if (freshQuickFilter === 'organic') {
        list = list.filter((p) => p.is_organic === true);
      } else if (freshQuickFilter === 'veg') {
        list = list.filter((p) => p.is_veg === true);
      } else if (freshQuickFilter === 'farm_fresh') {
        list = list.filter((p) => Boolean(p.prep_or_harvest_note) || p.is_organic === true);
      } else if (freshQuickFilter === 'under_30') {
        list = list.filter((p) => {
          const dist = getDistanceToVendor(p);
          return !dist.hasCustomerLocation || (dist.estimatedMinutes > 0 && dist.estimatedMinutes <= 30);
        });
      } else if (freshQuickFilter === 'hot_deals') {
        list = list.filter((p) => Boolean(p.is_hot_deal) || (p.discount_percentage || 0) > 0);
      }
    }

    // 2. Price filtering
    if (priceFilter === 'under_500') {
      list = list.filter((p) => {
        const price = Number(p.discounted_price ?? p.price ?? 0);
        return price < 500;
      });
    } else if (priceFilter === '500_2000') {
      list = list.filter((p) => {
        const price = Number(p.discounted_price ?? p.price ?? 0);
        return price >= 500 && price <= 2000;
      });
    } else if (priceFilter === '2000_5000') {
      list = list.filter((p) => {
        const price = Number(p.discounted_price ?? p.price ?? 0);
        return price >= 2000 && price <= 5000;
      });
    } else if (priceFilter === 'over_5000') {
      list = list.filter((p) => {
        const price = Number(p.discounted_price ?? p.price ?? 0);
        return price > 5000;
      });
    }

    // 3. Sorting
    if (sortBy === 'newest') {
      list.sort((a, b) => {
        const dateA = (a as any).created_at ? new Date((a as any).created_at).getTime() : 0;
        const dateB = (b as any).created_at ? new Date((b as any).created_at).getTime() : 0;
        return dateB - dateA;
      });
    } else if (sortBy === 'price_asc') {
      list.sort((a, b) => {
        const priceA = Number(a.discounted_price ?? a.price ?? 0);
        const priceB = Number(b.discounted_price ?? b.price ?? 0);
        return priceA - priceB;
      });
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => {
        const priceA = Number(a.discounted_price ?? a.price ?? 0);
        const priceB = Number(b.discounted_price ?? b.price ?? 0);
        return priceB - priceA;
      });
    } else if (isActiveEdible) {
      // Prioritize closest / fastest ETA for perishable categories
      list.sort((a, b) => (getDistanceToVendor(a).distanceKm ?? 9999) - (getDistanceToVendor(b).distanceKm ?? 9999));
    }

    return list;
  }, [products, activeSubcategorySlug, activeSubcategory, priceFilter, sortBy, isActiveEdible, freshQuickFilter, getDistanceToVendor]);

  // Browse All Departments view (`/categories`)
  if (isBrowseAll) {
    const renderCategoryCard = (cat: Category, isEdible: boolean) => {
      const imgSrc = resolveCategoryImageUrl(cat);
      const hasImg = Boolean(imgSrc) && !brokenCatImgs[cat.id];
      return (
        <div
          key={cat.id}
          onClick={() => navigate(`/category/${cat.slug}`)}
          className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between dark:bg-[#111827] dark:border-slate-800"
        >
          <div>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center font-bold overflow-hidden group-hover:scale-105 transition-transform dark:bg-emerald-950/60 dark:border-emerald-800/70">
                {hasImg ? (
                  <img
                    src={imgSrc!}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      setBrokenCatImgs((prev) => ({ ...prev, [cat.id]: true }));
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : isEdible ? (
                  <Apple className="w-6 h-6 text-[#059669]" />
                ) : (
                  <Package className="w-6 h-6 text-[#059669]" />
                )}
              </div>
              {isEdible && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold shrink-0 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400">
                  <Clock className="w-2.5 h-2.5" />
                  <span>Express 25m</span>
                </span>
              )}
            </div>
            <h3 className="font-bold text-sm sm:text-base text-slate-900 tracking-tight group-hover:text-[#059669] transition-colors dark:text-slate-100">
              {translateCategoryName(cat.slug, cat.name, language)}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 line-clamp-2 dark:text-slate-400">
              {translateCategoryDescription(cat.slug, cat.description, language)}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[11px] font-semibold tabular-nums dark:bg-emerald-950/60 dark:border-emerald-800/70">
              {t('cat.itemsAvailable', { count: cat.item_count })}
            </span>
            {isEdible && (
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">Fresh</span>
            )}
          </div>
        </div>
      );
    };

    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display dark:text-slate-100">
              {t('cat.allTitle')}
            </h1>
            <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">
              {t('cat.allSub')}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
            {(
              [
                { key: 'all' as const, label: 'All Departments' },
                { key: 'fresh' as const, label: 'Fresh Food, Fruits & Organic' },
                { key: 'retail' as const, label: 'Retail Stores' },
              ]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setEdibleGroupTab(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  edibleGroupTab === tab.key
                    ? 'bg-white dark:bg-[#0F172A] text-[#059669] dark:text-emerald-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onRetry={loadData} />
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-44 rounded-2xl bg-slate-200 animate-pulse dark:bg-slate-700" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {edibleGroupTab !== 'retail' && edibleCategories.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-xs font-extrabold dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-400">
                    <Leaf className="w-3.5 h-3.5" />
                    <span>Fresh Food, Fruits &amp; Organic Produce</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {edibleCategories.map((cat) => renderCategoryCard(cat, true))}
                </div>
              </section>
            )}

            {edibleGroupTab !== 'fresh' && retailCategories.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  General Retail &amp; Departments
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {retailCategories.map((cat) => renderCategoryCard(cat, false))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* 1. SOFT-MINT CATEGORY HEADER & SUBCATEGORY CAROUSEL STRIP */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-2xs dark:bg-[#111827] dark:border-slate-800">
          {/* Left Column (Category Title & Breadcrumb) */}
          <div className={`${hasSubcategories ? 'lg:w-[30%]' : 'w-full'} shrink-0`}>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              ← {t('cat.allDepartments') || 'All Departments'} / {categoryTitle}
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 font-display tracking-tight dark:text-slate-100">
              {categoryTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed line-clamp-2 dark:text-slate-400">
              {categoryDesc}
            </p>
          </div>

          {/* Right Column (Horizontal Visual Subcategory Cards) */}
          {hasSubcategories && (
            <div className="lg:w-[70%] w-full flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
              {/* All Items Card */}
              <button
                type="button"
                onClick={() => setActiveSubcategorySlug(null)}
                className={`min-w-[130px] max-w-[145px] bg-white rounded-xl p-2.5 border transition-all cursor-pointer flex flex-col items-start shadow-xs shrink-0 select-none text-left dark:bg-[#111827] ${activeSubcategorySlug === null
                    ? 'border-2 border-[#059669] ring-2 ring-emerald-500/20'
                    : 'border-slate-200 hover:border-[#059669] dark:border-slate-800'
                  }`}
              >
                <div className="w-full h-[84px] rounded-lg bg-emerald-50 overflow-hidden mb-2 flex items-center justify-center dark:bg-emerald-950/60">
                  <Sparkles className="w-6 h-6 text-[#059669]" />
                </div>
                <span className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight dark:text-slate-200">
                  All {categoryTitle}
                </span>
              </button>

              {/* Subcategories */}
              {subcategories.map((sub) => {
                const isSelected = activeSubcategorySlug === sub.slug;
                const subImgSrc = resolveCategoryImageUrl(sub);
                const hasImg = Boolean(subImgSrc) && !brokenCatImgs[sub.id];
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setActiveSubcategorySlug(isSelected ? null : sub.slug);
                    }}
                    className={`min-w-[130px] max-w-[145px] bg-white rounded-xl p-2.5 border transition-all cursor-pointer flex flex-col items-start shadow-xs shrink-0 select-none text-left dark:bg-[#111827] ${isSelected
                        ? 'border-2 border-[#059669] ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:border-[#059669] dark:border-slate-800'
                      }`}
                  >
                    <div className="w-full h-[84px] rounded-lg bg-slate-50 overflow-hidden mb-2 flex items-center justify-center dark:bg-slate-800/70">
                      {hasImg ? (
                        <img
                          src={subImgSrc!}
                          alt={sub.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            setBrokenCatImgs((prev) => ({ ...prev, [sub.id]: true }));
                          }}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60">
                          <Folder className="w-6 h-6 text-[#059669]" />
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight dark:text-slate-200">
                      {translateCategoryName(sub.slug, sub.name, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2. SECTION TOOLBAR & PRODUCT GRID BELOW */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 pb-20 space-y-6">
        {/* Contextual Fresh & Express Delivery Banner + Nearby Fresh Stores Strip */}
        {isActiveEdible && (
          <div className="space-y-4">
            <div
              data-testid="fresh-category-banner"
              className="bg-white dark:bg-[#111827] border border-emerald-200/80 dark:border-emerald-800/70 rounded-2xl p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/70 text-[#059669] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                    Fresh Food &amp; Farm Produce Near {activeCustomerLocationLabel}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    Delivered fresh in {expressEtaSample} · Temperature-safe local riders
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { key: 'all' as const, label: 'All' },
                    { key: 'organic' as const, label: '100% Organic' },
                    { key: 'veg' as const, label: 'Pure Veg' },
                    { key: 'farm_fresh' as const, label: 'Farm Fresh Today' },
                    { key: 'under_30' as const, label: 'Under 30 Mins' },
                    { key: 'hot_deals' as const, label: 'Hot Deals' },
                  ]
                ).map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setFreshQuickFilter(pill.key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      freshQuickFilter === pill.key
                        ? 'bg-[#059669] border-[#059669] text-white'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {nearbyFreshStores.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    Nearby Fresh Stores &amp; Kitchens
                  </h3>
                  <Link
                    to="/stores"
                    className="text-xs font-semibold text-[#059669] dark:text-emerald-400 hover:underline"
                  >
                    View all stores &rarr;
                  </Link>
                </div>
                <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
                  {nearbyFreshStores.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => navigate(`/stores/${st.slug}`)}
                      className="min-w-[230px] max-w-[260px] shrink-0 text-left bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 hover:border-emerald-300 rounded-2xl p-3.5 shadow-2xs transition-all cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800 text-[#059669] flex items-center justify-center shrink-0">
                            <Store className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                            {st.name}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            st.isOnline
                              ? 'bg-emerald-50 text-[#059669] border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800'
                              : 'bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                          }`}
                        >
                          {st.isOnline ? 'Open' : 'Closed'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums pt-1 border-t border-slate-100 dark:border-slate-800">
                        <span className="inline-flex items-center gap-1 font-medium text-[#059669] dark:text-emerald-400 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{st.distanceLabel} · {st.etaLabel}</span>
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-700 dark:text-amber-300 shrink-0">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>{st.rating.toFixed(1)}</span>
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70 mb-6 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight dark:text-slate-100">
              {activeSubcategory
                ? translateCategoryName(activeSubcategory.slug, activeSubcategory.name, language)
                : `All ${categoryTitle} Products`}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[#4F46E5] text-[11px] font-semibold tabular-nums dark:bg-slate-800/80">
              {finalFilteredProducts.length} {finalFilteredProducts.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Filter by: Price */}
            <div className="flex items-center gap-1.5 text-xs">
              <label htmlFor="filter-by-price" className="text-slate-500 font-medium hidden sm:inline dark:text-slate-400">
                Filter by:
              </label>
              <select
                id="filter-by-price"
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:outline-none focus:border-[#059669] cursor-pointer shadow-2xs dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:bg-[#111827]"
              >
                <option value="all">All Prices</option>
                <option value="under_500">Under NPR 500</option>
                <option value="500_2000">NPR 500 - 2,000</option>
                <option value="2000_5000">NPR 2,000 - 5,000</option>
                <option value="over_5000">Over NPR 5,000</option>
              </select>
            </div>

            {/* Sort by */}
            <div className="flex items-center gap-1.5 text-xs">
              <label htmlFor="sort-by-filter" className="text-slate-500 font-medium hidden sm:inline dark:text-slate-400">
                Sort by:
              </label>
              <select
                id="sort-by-filter"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium focus:outline-none focus:border-[#059669] cursor-pointer shadow-2xs dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:bg-[#111827]"
              >
                <option value="best_match">Best Match</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onRetry={loadData} />
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : finalFilteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {finalFilteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl py-12 px-6 text-center text-sm text-slate-500 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-800">
            <p className="font-medium">
              No products available in this subcategory yet — check back soon.
            </p>
            {activeSubcategorySlug && (
              <button
                type="button"
                onClick={() => setActiveSubcategorySlug(null)}
                className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-600 text-xs font-semibold text-emerald-700 transition-colors cursor-pointer dark:bg-[#111827] dark:border-slate-800 dark:text-emerald-400"
              >
                View all {categoryTitle} products
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
