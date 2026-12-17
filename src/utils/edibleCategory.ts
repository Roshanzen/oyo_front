import { Category } from '../types';

export const EDIBLE_CATEGORY_SLUGS = new Set([
  'groceries',
  'grocery',
  'grocery-staples',
  'fruits',
  'vegetables',
  'fruits-vegetables',
  'fruits-and-vegetables',
  'dairy',
  'dairy-bakery',
  'dairy-eggs',
  'bakery',
  'food',
  'foods',
  'fresh-produce',
  'produce',
  'spices',
  'grains',
  'organic-gourmet',
  'organic-products',
  'organic',
  'snacks-beverages',
  'meat-seafood',
  'beverages',
  'beverage',
  'snacks',
  'tea-coffee',
  'honey',
]);

const EDIBLE_CATEGORY_TOKENS = new Set([
  'groceries',
  'grocery',
  'fruit',
  'fruits',
  'vegetable',
  'vegetables',
  'dairy',
  'bakery',
  'food',
  'foods',
  'organic',
  'beverage',
  'beverages',
  'produce',
  'spice',
  'spices',
  'grain',
  'grains',
]);

export function matchesEdibleSlugOrName(slug?: string | null, name?: string | null): boolean {
  const s = (slug || '').trim().toLowerCase();
  const n = (name || '').trim().toLowerCase();
  if (!s && !n) return false;
  if (EDIBLE_CATEGORY_SLUGS.has(s) || EDIBLE_CATEGORY_SLUGS.has(n)) {
    return true;
  }
  const tokens = `${s} ${n}`.split(/[\s\-_&,/]+/).filter(Boolean);
  return tokens.some((token) => EDIBLE_CATEGORY_TOKENS.has(token));
}

export interface CategoryDescriptorLike {
  slug?: string | null;
  name?: string | null;
  is_edible?: boolean;
  category_group?: string | null;
  parent_slug?: string | null;
  parent_name?: string | null;
  parent?: string | number | { slug?: string | null; name?: string | null; is_edible?: boolean; category_group?: string | null } | null;
}

export function isEdibleCategoryDescriptor(
  category?: CategoryDescriptorLike | null,
  fallbackSlug?: string | null,
  fallbackName?: string | null
): boolean {
  if (category?.is_edible === true || category?.category_group === 'fresh_food') return true;
  if (category?.is_edible === false) return false;
  const parentObj =
    category?.parent && typeof category.parent === 'object' ? category.parent : null;
  if (parentObj?.is_edible === true || parentObj?.category_group === 'fresh_food') return true;
  if (parentObj?.is_edible === false) return false;
  if (matchesEdibleSlugOrName(category?.slug, category?.name)) return true;
  if (matchesEdibleSlugOrName(category?.parent_slug, category?.parent_name)) return true;
  if (matchesEdibleSlugOrName(parentObj?.slug, parentObj?.name)) return true;
  return matchesEdibleSlugOrName(fallbackSlug, fallbackName);
}

export function isEdibleCategorySlugInTree(
  categorySlug: string | undefined | null,
  categories: Category[] = []
): boolean {
  const target = (categorySlug || '').trim().toLowerCase();
  if (!target) return false;

  for (const cat of categories) {
    if (!cat) continue;
    const catEdible =
      cat.is_edible === true || cat.category_group === 'fresh_food'
        ? true
        : cat.is_edible === false
        ? false
        : matchesEdibleSlugOrName(cat.slug, cat.name);
    if ((cat.slug || '').trim().toLowerCase() === target) {
      return catEdible;
    }
    if (Array.isArray(cat.subcategories)) {
      for (const sub of cat.subcategories) {
        if ((sub?.slug || '').trim().toLowerCase() === target) {
          if (sub.is_edible === true || sub.category_group === 'fresh_food') return true;
          if (sub.is_edible === false) return false;
          return matchesEdibleSlugOrName(sub.slug, sub.name) || catEdible;
        }
      }
    }
  }

  return matchesEdibleSlugOrName(categorySlug);
}
