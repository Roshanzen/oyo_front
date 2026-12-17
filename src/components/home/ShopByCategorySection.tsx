import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, AlertCircle, Folder, Package, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Category } from '../../types';
import { categoryService } from '../../services';
import { useApp } from '../../context';
import { translateCategoryName } from '../../i18n';
import { resolveCategoryImageUrl } from '../../utils';

interface ShopByCategorySectionProps {
  initialCategories?: Category[];
  initialLoading?: boolean;
}

export default function ShopByCategorySection({
  initialCategories,
  initialLoading,
}: ShopByCategorySectionProps) {
  const navigate = useNavigate();
  const { language } = useApp();

  const [categories, setCategories] = useState<Category[]>(() => {
    if (!Array.isArray(initialCategories)) return [];
    return initialCategories
      .filter((cat) => (cat.parent_id == null && cat.parent == null) && (cat as any).is_active !== false)
      .sort((a, b) => (a.ordering ?? 0) - (b.ordering ?? 0));
  });
  const [loading, setLoading] = useState<boolean>(
    initialLoading !== undefined ? initialLoading : initialCategories ? false : true
  );
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  }, []);

  useEffect(() => {
    checkScrollability();
    const el = scrollContainerRef.current;
    if (!el) return;

    el.addEventListener('scroll', checkScrollability, { passive: true });
    window.addEventListener('resize', checkScrollability, { passive: true });

    return () => {
      el.removeEventListener('scroll', checkScrollability);
      window.removeEventListener('resize', checkScrollability);
    };
  }, [checkScrollability, categories, loading]);

  const handleScroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.75, 240);
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const uniqueCategories = useMemo(() => {
    const seenNames = new Set<string>();
    const list: Category[] = [];
    for (const cat of categories) {
      if (!cat) continue;
      const norm = (cat.name || '').trim().toLowerCase();
      if (norm) {
        if (!seenNames.has(norm)) {
          seenNames.add(norm);
          list.push(cat);
        }
      } else {
        list.push(cat);
      }
    }
    return list;
  }, [categories]);

  const fetchCategories = useCallback(async (isInitial = false) => {
    try {
      if (!isInitial) setLoading(true);
      setError(null);
      const res = await categoryService.getCategories({ bypassCache: !isInitial });
      const rawResults = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
      const activeCats = rawResults
        .filter((cat) => (cat.parent_id == null && cat.parent == null) && (cat as any).is_active !== false)
        .sort((a, b) => (a.ordering ?? 0) - (b.ordering ?? 0));

      setCategories(activeCats.length > 0 ? activeCats : rawResults);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setError(err?.message || 'Failed to load categories');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCategories === undefined) {
      fetchCategories(true);
      return;
    }
    const filteredInitial = (Array.isArray(initialCategories) ? initialCategories : [])
      .filter((cat) => (cat.parent_id == null && cat.parent == null) && (cat as any).is_active !== false)
      .sort((a, b) => (a.ordering ?? 0) - (b.ordering ?? 0));
    setCategories(filteredInitial);
    if (initialLoading !== undefined) {
      setLoading(initialLoading);
    }
  }, [initialCategories, initialLoading, fetchCategories]);

  useEffect(() => {
    const handleUpdated = () => {
      fetchCategories(false);
    };
    window.addEventListener('categories:updated', handleUpdated);
    return () => {
      window.removeEventListener('categories:updated', handleUpdated);
    };
  }, [fetchCategories]);

  return (
    <section
      data-testid="shop-by-category-section"
      className="py-5 sm:py-7 bg-transparent select-none"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10">
        {/* Section Header (Matches ProductSection & Nearby Stores) */}
        <div className="flex items-center justify-between w-full gap-4 mb-4">
          <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Popular Categories
          </h2>
          <Link
            to="/categories"
            className="text-xs sm:text-sm font-semibold text-[#059669] dark:text-emerald-400 hover:text-[#047857] dark:hover:text-emerald-300 hover:underline inline-flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
            title="Explore All Categories"
          >
            <span>Explore All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Loading State: Single-Row Responsive Squircle Skeleton */}
        {loading && (
          <div className="flex items-start gap-3 sm:gap-4 overflow-hidden pb-2 pt-1">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={`cat-skeleton-${idx}`}
                className="w-[88px] sm:w-[116px] md:w-[130px] lg:flex-1 lg:min-w-[116px] shrink-0 flex flex-col items-center"
              >
                <div className="aspect-square w-full rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="mt-2 h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-rose-200 dark:border-rose-900/60 text-center flex flex-col items-center justify-center gap-2">
            <div className="flex items-center gap-2 text-rose-600 font-semibold text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchCategories(false)}
              className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200 transition-colors cursor-pointer dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && uniqueCategories.length === 0 && (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center">
            <Folder className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No categories found</p>
            <p className="text-xs text-slate-400 mt-0.5">Active categories will appear here once configured.</p>
          </div>
        )}

        {/* Horizontal Carousel Track with Floating Side Arrows (Matches ProductSection) */}
        {!loading && !error && uniqueCategories.length > 0 && (
          <div className="relative group/carousel">
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScroll('left')}
                aria-label="Scroll categories left"
                className="hidden md:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#059669] dark:hover:text-emerald-400 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScroll('right')}
                aria-label="Scroll categories right"
                className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-md border border-slate-200 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#059669] dark:hover:text-emerald-400 transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            <div
              ref={scrollContainerRef}
              className="flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2 pt-1 px-1 -mx-1"
            >
              {uniqueCategories.map((cat) => {
                const uploadedSrc = resolveCategoryImageUrl(cat);
                const isBroken = Boolean(failedImages[cat.id]);
                const hasValidImage = Boolean(uploadedSrc) && !isBroken;
                const displayName = translateCategoryName(cat.slug, cat.name, language);

                const handleNavigate = () => {
                  navigate(cat.slug ? `/category/${cat.slug}` : `/category/${cat.id}`);
                };

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={handleNavigate}
                    className="w-[88px] sm:w-[116px] md:w-[130px] lg:flex-1 lg:min-w-[116px] shrink-0 snap-start group flex flex-col items-center text-center cursor-pointer focus:outline-none select-none"
                  >
                    <div className="aspect-square w-full rounded-xl bg-[#F3F4F6] dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-center p-1.5 overflow-hidden transition-transform duration-200 group-hover:scale-[1.03] group-hover:border-emerald-300 dark:group-hover:border-emerald-700">
                      {hasValidImage ? (
                        <img
                          src={uploadedSrc!}
                          alt={displayName || cat.name || 'Category'}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => {
                            setFailedImages((prev) => ({
                              ...prev,
                              [cat.id]: true,
                            }));
                          }}
                          className="w-full h-full object-cover rounded-xl drop-shadow-xs transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <Package className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600/75 dark:text-emerald-400/80 stroke-[1.6]" />
                      )}
                    </div>
                    <span className="mt-2 text-center text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-[#059669] dark:group-hover:text-emerald-400 leading-snug line-clamp-2 transition-colors">
                      {displayName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
