import { Category, Product } from '../types';
import {
  CategoryDescriptorLike,
  isEdibleCategoryDescriptor,
  isEdibleCategorySlugInTree,
} from './edibleCategory';

export type CategoryUnitMode = 'grocery' | 'fashion' | 'general';

export interface CategoryUnitProfile {
  mode: CategoryUnitMode;
  label: string;
  labelNe: string;
  placeholder: string;
  presets: string[];
  required: boolean;
}

const BEVERAGE_LIQUOR_PATTERN = /\b(liquor|beverage|beverages|drink|drinks|wine|beer|whisky|whiskey|spirits|tea|coffee|juice)\b/i;
const FASHION_PATTERN = /\b(fashion|clothing|apparel|garment|wear|shirt|tshirt|t-shirt|shoes|footwear|shawl|shawls|pashmina|kurta|saree|dress)\b/i;
const GENERIC_OR_GROCERY_UNIT_REGEX =
  /^(standard|piece|pieces|pcs|unit|packet|bundle|pack of \d+|\d*(?:\.\d+)?\s*(g|gm|gms|gram|grams|kg|kgs|ml|l|ltr|litre|litres))$/i;

function resolveCategoryStrings(
  categorySlug?: string | null,
  categories: Category[] = [],
  categoryName?: string | null
): string {
  const target = (categorySlug || '').trim().toLowerCase();
  const parts: string[] = [];
  if (categorySlug) parts.push(categorySlug);
  if (categoryName) parts.push(categoryName);

  for (const cat of categories) {
    if (!cat) continue;
    if ((cat.slug || '').trim().toLowerCase() === target) {
      parts.push(cat.slug || '', cat.name || '');
      break;
    }
    if (Array.isArray(cat.subcategories)) {
      const sub = cat.subcategories.find((s) => (s?.slug || '').trim().toLowerCase() === target);
      if (sub) {
        parts.push(sub.slug || '', sub.name || '', cat.slug || '', cat.name || '');
        break;
      }
    }
  }
  return parts.join(' ').trim();
}

export function isGroceryOrBeverageCategory(
  category?: CategoryDescriptorLike | null,
  fallbackSlug?: string | null,
  fallbackName?: string | null
): boolean {
  if (isEdibleCategoryDescriptor(category, fallbackSlug, fallbackName)) {
    return true;
  }
  const combined = [
    category?.slug,
    category?.name,
    category?.parent_slug,
    category?.parent_name,
    category?.parent?.slug,
    category?.parent?.name,
    fallbackSlug,
    fallbackName,
  ]
    .filter(Boolean)
    .join(' ');
  return BEVERAGE_LIQUOR_PATTERN.test(combined);
}

export function getCategoryUnitProfile(
  categorySlug?: string | null,
  categories: Category[] = [],
  categoryName?: string | null
): CategoryUnitProfile {
  const combined = resolveCategoryStrings(categorySlug, categories, categoryName);

  if (
    isEdibleCategorySlugInTree(categorySlug, categories) ||
    BEVERAGE_LIQUOR_PATTERN.test(combined)
  ) {
    return {
      mode: 'grocery',
      label: 'Weight / Volume / Pack',
      labelNe: 'परिमाण / तौल / प्याक',
      placeholder: 'e.g. 250g, 500g, 1 kg, 750ml, 1L, Packet',
      presets: ['250g', '500g', '1 kg', '750ml', '1L', 'Packet', 'Bundle'],
      required: false,
    };
  }

  if (FASHION_PATTERN.test(combined)) {
    return {
      mode: 'fashion',
      label: 'Size / Color Variant (Optional)',
      labelNe: 'साइज / रङ (ऐच्छिक)',
      placeholder: 'Optional — e.g. S, M, L, XL, Free Size, Blue',
      presets: ['S', 'M', 'L', 'XL', 'Free Size'],
      required: false,
    };
  }

  return {
    mode: 'general',
    label: 'Variant / Spec (Optional)',
    labelNe: 'भेरिएन्ट / स्पेसिफिकेशन (ऐच्छिक)',
    placeholder: 'Optional — e.g. Color, Model, Edition',
    presets: [],
    required: false,
  };
}

export function isGenericOrGroceryUnit(unit?: string | null): boolean {
  const cleaned = (unit || '').trim();
  if (!cleaned) return true;
  return GENERIC_OR_GROCERY_UNIT_REGEX.test(cleaned);
}

export function resolveProductCardUnitLabel(product: Partial<Product>): string | null {
  const rawUnit = (product.unit || '').trim();
  const isGroceryOrDrink = isGroceryOrBeverageCategory(
    product.category as CategoryDescriptorLike | undefined,
    product.category_slug,
    product.category?.name
  );

  if (isGroceryOrDrink) {
    if (!rawUnit || /^(standard|piece|pieces|pcs)$/i.test(rawUnit)) {
      return null;
    }
    return rawUnit;
  }

  // Non-grocery categories (Fashion, Electronics, Bike Parts, Books, Handicrafts):
  // Never display generic/grocery weight/volume/pack placeholders like "250g", "piece", or "Pack of 1".
  if (rawUnit && !isGenericOrGroceryUnit(rawUnit)) {
    return rawUnit;
  }

  const sizes = Array.isArray(product.available_sizes)
    ? product.available_sizes.map((s) => String(s || '').trim()).filter(Boolean)
    : [];
  if (sizes.length > 0) {
    return sizes.slice(0, 3).join(' / ');
  }

  const colors = Array.isArray(product.available_colors)
    ? product.available_colors.map((c) => String(c?.name || '').trim()).filter(Boolean)
    : [];
  if (colors.length > 0) {
    return colors.slice(0, 2).join(' · ');
  }

  if (Array.isArray(product.variants)) {
    for (const v of product.variants) {
      const size = String((v as any)?.size || '').trim();
      const color = String((v as any)?.color || (v as any)?.color_name || '').trim();
      if (size && color) return `${size} · ${color}`;
      if (size) return size;
      if (color) return color;
    }
  }

  return null;
}
