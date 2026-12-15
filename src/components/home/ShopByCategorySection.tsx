import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, AlertCircle, Folder, Package, ChevronLeft, ChevronRight } from 'lucide-react';
import { Category } from '../../types';
import { categoryService } from '../../services';
import { useApp } from '../../context';
import { translateCategoryName } from '../../i18n';
import { resolveCategoryImageUrl } from '../../utils';

interface ShopByCategorySectionProps {
  initialCategories?: Category[];
  initialLoading?: boolean;
}

function getItemsPerPageForWidth(width: number): number {
  if (width >= 1024) return 20; // 10 cols x 2 rows
  if (width >= 768) return 16;  // 8 cols x 2 rows
  if (width >= 640) return 12;  // 6 cols x 2 rows
  return 8;                     // 4 cols x 2 rows
}

export default function ShopByCategorySection({
  initialCategories,
  initialLoading,
}: ShopByCategorySectionProps) {
  const navigate = useNavigate();
  const { language } = useApp();

  const [categories, setCategories] = useState<Category[]>(initialCategories || []);
  const [loading, setLoading] = useState<boolean>(
    initialLoading !== undefined ? initialLoading : initialCategories ? false : true
  );
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState<number>(() =>
    typeof window !== 'undefined' ? getItemsPerPageForWidth(window.innerWidth) : 20
  );

  useEffect(() => {
    const onResize = () => {
      setItemsPerPage(getItemsPerPageForWidth(window.innerWidth));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const pages = useMemo(() => {
    const chunks: Category[][] = [];
    for (let i = 0; i < categories.length; i += itemsPerPage) {
      chunks.push(categories.slice(i, i + itemsPerPage));
    }
    return chunks.length > 0 ? chunks : [[]];
  }, [categories, itemsPerPage]);

  const totalPages = Math.max(1, pages.length);

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages - 1));
  }, [totalPages]);

  const handleSlide = (direction: 'left' | 'right') => {
    setCurrentPage((prev) => {
      if (direction === 'left') return Math.max(0, prev - 1);
      return Math.min(totalPages - 1, prev + 1);
    });
  };

  const fetchCategories = useCallback(async (isInitial = false) => {
    try {
      if (!isInitial) setLoading(true);
      setError(null);
      const res = await categoryService.getCategories({ bypassCache: !isInitial });
      const rawResults = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
      const activeCats = rawResults
        .filter((cat) => (cat.parent_id == null && cat.parent == null) && (cat as any).is_active !== false)
        .sort((a, b) => (a.ordering ?? 0) - (b.ordering ?? 0));

      const seenNames = new Set<string>();
      const uniqueCats: Category[] = [];
      for (const cat of activeCats) {
        if (!cat) continue;
        const norm = (cat.name || '').trim().toLowerCase();
        if (norm) {
          if (!seenNames.has(norm)) {
            seenNames.add(norm);
            uniqueCats.push(cat);
          }
        } else {
          uniqueCats.push(cat);
        }
      }

      setCategories(uniqueCats.length > 0 ? uniqueCats : rawResults);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setError(err?.message || 'Failed to load categories');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialCategories || initialCategories.length === 0) {
      fetchCategories(true);
    } else {
      setCategories(initialCategories);
      if (initialLoading !== undefined) setLoading(initialLoading);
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
      className="py-5 sm:py-6 bg-transparent my-1 select-none"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex items-center justify-between w-full gap-4 mb-4">
          <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Popular Categories
          </h2>
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSlide('left')}
                disabled={currentPage === 0}
                aria-label="Previous categories"
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSlide('right')}
                disabled={currentPage >= totalPages - 1}
                aria-label="Next categories"
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-4 w-px bg-slate-200 dark:bg-slate-700"
            />
            <Link
              to="/categories"
              className="text-xs sm:text-sm font-semibold text-[#059669] dark:text-emerald-400 hover:text-[#047857] dark:hover:text-emerald-300 hover:underline inline-flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
              title="Explore All Categories"
            >
              <span>Explore All Categories</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        {/* Loading State: Squircle Skeleton Grid */}
        {loading && (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-x-3 sm:gap-x-4 gap-y-5">
            {Array.from({ length: 20 }).map((_, idx) => (
              <div key={`cat-skeleton-${idx}`} className="flex flex-col items-center">
                <div className="aspect-square w-full rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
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
        {!loading && !error && categories.length === 0 && (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-center">
            <Folder className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No categories found</p>
            <p className="text-xs text-slate-400 mt-0.5">Active categories will appear here once configured.</p>
          </div>
        )}

        {/* 2-Row x 10-Column Paginated Minimal Squircle Tile Grid */}
        {!loading && !error && categories.length > 0 && (
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentPage * 100}%)` }}
            >
              {pages.map((pageCats, pageIdx) => (
                <div
                  key={`cat-page-${pageIdx}`}
                  className="w-full shrink-0 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-x-3 sm:gap-x-4 gap-y-5 py-1"
                >
                  {pageCats.map((cat) => {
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
                        className="group flex flex-col items-center text-center cursor-pointer focus:outline-none select-none min-w-0"
                      >
                        <div className="aspect-square w-full rounded-2xl bg-[#F3F4F6] dark:bg-slate-800/90 flex items-center justify-center p-3 overflow-hidden transition-transform duration-200 group-hover:scale-105">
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
                              className="w-full h-full object-contain drop-shadow-sm"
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
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
