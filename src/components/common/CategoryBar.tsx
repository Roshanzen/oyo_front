import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { categoryService } from '../../services';
import { Category } from '../../types';
import { useLanguage } from '../../hooks';
import { translateCategoryName } from '../../i18n';
import { isEdibleCategoryDescriptor } from '../../utils';
import {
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
  ChevronRight,
  ChevronDown,
  ArrowRight,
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

export default function CategoryBar() {
  const { language, t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [hoveredCat, setHoveredCat] = useState<Category | null>(null);
  const [hoveredSubId, setHoveredSubId] = useState<string | null>(null);
  const [mobileExpandedCatId, setMobileExpandedCatId] = useState<string | null>(null);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const megaMenuRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function fetchCategories(bypassCache = false) {
      try {
        setLoading(true);
        const res = await categoryService.getCategories(bypassCache ? { bypassCache: true } : undefined);
        const list = Array.isArray(res?.results) ? res.results : (Array.isArray(res) ? res : []);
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
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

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

  const openMegaMenu = (cat: Category) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (Array.isArray(cat.subcategories) && cat.subcategories.length > 0) {
      setHoveredCat(cat);
    } else {
      setHoveredCat(null);
    }
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setHoveredCat(null), 140);
  };

  const cancelCloseMegaMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  };

  return (
    <nav
      aria-label="Category Navigation"
      onMouseLeave={scheduleCloseMegaMenu}
      className="relative w-full bg-white/95 dark:bg-[#0F172A]/95 border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200 select-none"
    >
      <div className="relative w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center gap-2">
        <div
          ref={scrollRef}
          onScroll={updateScrollIndicator}
          className="relative flex-1 flex items-center justify-start gap-2 overflow-x-auto no-scrollbar pr-2"
        >
          {/* Fixed Left "All Stores" Pill (scrolling categories pass cleanly behind this z-20 pill) */}
          <div className="sticky left-0 z-20 flex items-center pr-2 bg-white dark:bg-[#0F172A] shrink-0">
            <button
              type="button"
              onClick={() => navigate('/stores')}
              onMouseEnter={() => setHoveredCat(null)}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 shrink-0 transition-all duration-200 cursor-pointer border border-transparent ${
                currentPath === '/stores' || currentPath === '/'
                  ? 'bg-[#059669] text-white shadow-xs'
                  : 'bg-slate-100/90 text-slate-700 hover:border-emerald-300 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-emerald-500/60 hover:text-slate-900 dark:hover:text-white'
              }`}
              aria-current={currentPath === '/stores' ? 'page' : undefined}
            >
              <Store
                className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                  currentPath === '/stores' || currentPath === '/' ? 'text-white' : 'text-[#009640]'
                }`}
              />
              <span>{t('catbar.allStores') || 'All Stores'}</span>
            </button>
            <div className="w-2 h-full bg-gradient-to-r from-white dark:from-[#0F172A] to-transparent pointer-events-none" />
          </div>

          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 w-24 sm:w-28 bg-slate-200/70 rounded-full animate-pulse shrink-0 dark:bg-slate-700"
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
                  aria-haspopup={hasSubcategories ? 'true' : undefined}
                  aria-expanded={hasSubcategories ? (isExpandedOnDesktop || isExpandedOnMobile) : undefined}
                  onMouseEnter={() => {
                    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
                      openMegaMenu(cat);
                      setHoveredSubId(null);
                    }
                  }}
                  onFocus={() => {
                    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
                      openMegaMenu(cat);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setHoveredCat(null);
                      setHoveredSubId(null);
                      setMobileExpandedCatId(null);
                    } else if (e.key === 'ArrowDown' && hasSubcategories) {
                      e.preventDefault();
                      openMegaMenu(cat);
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
                    setHoveredCat(null);
                    setHoveredSubId(null);
                    setMobileExpandedCatId(null);
                    navigate(`/category/${cat.slug}`);
                  }}
                  className={`relative z-10 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 shrink-0 transition-all duration-200 cursor-pointer border border-transparent ${
                    isActive
                      ? 'bg-[#059669] text-white shadow-xs'
                      : isExpandedOnDesktop || isExpandedOnMobile
                      ? 'bg-emerald-50 text-[#059669] border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                      : 'bg-slate-100/90 text-slate-700 hover:border-emerald-300 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-emerald-500/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <IconComp
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-[#009640]'
                    }`}
                  />
                  <span className="whitespace-nowrap">
                    {translateCategoryName(cat.slug, cat.name, language)}
                  </span>
                  {isEdibleCategoryDescriptor(cat) && !isActive && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold leading-none shrink-0 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400">
                      Fresh
                    </span>
                  )}
                  {hasSubcategories && (
                    <ChevronDown
                      className={`w-3 h-3 opacity-70 shrink-0 transition-transform duration-150 ${
                        isExpandedOnDesktop || isExpandedOnMobile ? 'rotate-180' : ''
                      }`}
                    />
                  )}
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
          className={`shrink-0 z-20 w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] flex items-center justify-center shadow-2xs transition-all cursor-pointer ${
            canScrollRight ? 'opacity-100' : 'opacity-50'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Multi-Column Category Hover Mega-Menu (Desktop) */}
      {hoveredCat && Array.isArray(hoveredCat.subcategories) && hoveredCat.subcategories.length > 0 && (
        <div
          ref={megaMenuRef}
          onMouseEnter={cancelCloseMegaMenu}
          onMouseLeave={() => {
            setHoveredSubId(null);
            scheduleCloseMegaMenu();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setHoveredCat(null);
              setHoveredSubId(null);
            }
          }}
          data-testid="category-mega-menu"
          className="hidden md:block absolute left-0 right-0 top-full z-40 bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 shadow-xl transition-all duration-150"
        >
          <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-8 py-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  {translateCategoryName(hoveredCat.slug, hoveredCat.name, language)}
                </h3>
                {hoveredCat.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {hoveredCat.description}
                  </p>
                )}
              </div>
              <Link
                to={`/category/${hoveredCat.slug}`}
                onClick={() => {
                  setHoveredCat(null);
                  setHoveredSubId(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] dark:text-emerald-400 hover:underline"
              >
                <span>View All {translateCategoryName(hoveredCat.slug, hoveredCat.name, language)}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {hoveredCat.subcategories.map((sub) => {
                const nestedChildren = Array.isArray(sub.subcategories) ? sub.subcategories : [];
                const isSubHovered = hoveredSubId === sub.id;
                return (
                  <div
                    key={sub.id}
                    onMouseEnter={() => setHoveredSubId(sub.id)}
                    onMouseLeave={() => setHoveredSubId((prev) => (prev === sub.id ? null : prev))}
                    className={`relative rounded-xl p-2 transition-colors ${
                      isSubHovered && nestedChildren.length > 0
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 ring-1 ring-emerald-200 dark:ring-emerald-800/70'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Link
                      to={`/category/${sub.slug}`}
                      onClick={() => {
                        setHoveredCat(null);
                        setHoveredSubId(null);
                      }}
                      className="flex items-center justify-between gap-1 text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-[#059669] dark:hover:text-emerald-400 transition-colors"
                    >
                      <span>{translateCategoryName(sub.slug, sub.name, language)}</span>
                      {nestedChildren.length > 0 && (
                        <ChevronRight
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                            isSubHovered ? 'translate-x-0.5 text-[#059669]' : 'text-slate-400'
                          }`}
                        />
                      )}
                    </Link>

                    {nestedChildren.length > 0 && (
                      <div
                        className={`mt-1.5 pl-2.5 border-l-2 transition-all duration-150 ${
                          isSubHovered
                            ? 'border-[#059669] dark:border-emerald-500'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <ul className="space-y-1">
                          {nestedChildren.map((child) => (
                            <li key={child.id}>
                              <Link
                                to={`/category/${child.slug}`}
                                onClick={() => {
                                  setHoveredCat(null);
                                  setHoveredSubId(null);
                                }}
                                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 transition-colors"
                              >
                                {translateCategoryName(child.slug, child.name, language)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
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
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-[#0F172A] px-4 py-3 space-y-2.5"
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
