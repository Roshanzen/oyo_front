import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { categoryService } from '../../services';
import { Category } from '../../types';
import { useLanguage } from '../../hooks';
import { translateCategoryName } from '../../i18n';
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
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoading(true);
        const res = await categoryService.getCategories({ bypassCache: true });
        const list = Array.isArray(res?.results) ? res.results : (Array.isArray(res) ? res : []);
        setCategories(list);
      } catch (err) {
        console.error('Failed to load categories', err);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();

    const handleCategoriesUpdated = () => {
      fetchCategories();
    };
    window.addEventListener('categories:updated', handleCategoriesUpdated);
    return () => {
      window.removeEventListener('categories:updated', handleCategoriesUpdated);
    };
  }, []);

  const currentPath = location.pathname;

  // Deduplicate categories by normalized name: cat.name.trim().toLowerCase()
  // Retains only the first occurrence while preserving the original category object, slug, ID, etc.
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
        // Safe fallback for records with missing name
        uniqueCategories.push(cat);
      }
    }

    return uniqueCategories;
  }, [categories]);

  const resolveIcon = (cat: Category) => {
    if (cat.icon && ICON_MAP[cat.icon]) return ICON_MAP[cat.icon];
    const slugLower = (cat.slug || '').toLowerCase();
    for (const [key, icon] of Object.entries(ICON_MAP)) {
      if (slugLower.includes(key)) return icon;
    }
    return Package;
  };

  return (
    <nav
      aria-label="Category Navigation"
      className="w-full bg-transparent transition-colors duration-200 select-none"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-start gap-2.5 overflow-x-auto no-scrollbar">
        {/* All Stores Pill */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 transition-all duration-200 cursor-pointer border border-transparent ${
            currentPath === '/'
              ? 'bg-[#059669] text-white shadow-xs'
              : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:border-emerald-300 dark:hover:border-emerald-500/60 hover:text-slate-900 dark:hover:text-white'
          }`}
          aria-current={currentPath === '/' ? 'page' : undefined}
        >
          <Store
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-colors ${
              currentPath === '/' ? 'text-white' : 'text-[#009640]'
            }`}
          />
          <span>{t('catbar.allStores') || 'All Stores'}</span>
        </button>

        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-9 w-24 sm:w-28 bg-slate-200/70 rounded-full animate-pulse shrink-0 dark:bg-slate-700"
            />
          ))
        ) : (
          (displayCategories || []).map((cat) => {
            const IconComp = resolveIcon(cat);
            const isActive =
              currentPath === `/category/${cat.slug}` ||
              currentPath === `/categories/${cat.slug}` ||
              currentPath === `/departments/${cat.slug}`;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/category/${cat.slug}`)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 transition-all duration-200 cursor-pointer border border-transparent ${
                  isActive
                    ? 'bg-[#059669] text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:border-emerald-300 dark:hover:border-emerald-500/60 hover:text-slate-900 dark:hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <IconComp
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-[#009640]'
                  }`}
                />
                <span className="whitespace-nowrap">
                  {translateCategoryName(cat.slug, cat.name, language)}
                </span>
              </button>
            );
          })
        )}
      </div>
    </nav>
  );
}
