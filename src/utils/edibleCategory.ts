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
  'snacks-beverages',
  'meat-seafood',
  'beverages',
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
  parent_slug?: string | null;
  parent_name?: string | null;
  parent?: { slug?: string | null; name?: string | null } | null;
}

export function isEdibleCategoryDescriptor(
  category?: CategoryDescriptorLike | null,
  fallbackSlug?: string | null,
  fallbackName?: string | null
): boolean {
  if (matchesEdibleSlugOrName(category?.slug, category?.name)) return true;
  if (matchesEdibleSlugOrName(category?.parent_slug, category?.parent_name)) return true;
  if (matchesEdibleSlugOrName(category?.parent?.slug, category?.parent?.name)) return true;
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
    if ((cat.slug || '').trim().toLowerCase() === target) {
      return matchesEdibleSlugOrName(cat.slug, cat.name);
    }
    if (Array.isArray(cat.subcategories)) {
      for (const sub of cat.subcategories) {
        if ((sub?.slug || '').trim().toLowerCase() === target) {
          return (
            matchesEdibleSlugOrName(sub.slug, sub.name) ||
            matchesEdibleSlugOrName(cat.slug, cat.name)
          );
        }
      }
    }
  }

  return matchesEdibleSlugOrName(categorySlug);
}
