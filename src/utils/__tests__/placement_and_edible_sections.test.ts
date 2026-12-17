import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isEdibleCategoryDescriptor, isEdibleCategorySlugInTree } from '../edibleCategory';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('isEdibleCategoryDescriptor recognizes backend is_edible, category_group=fresh_food, and produce keywords', () => {
  assert.equal(isEdibleCategoryDescriptor({ is_edible: true, slug: 'custom-farm-box', name: 'Harvest Box' }), true);
  assert.equal(isEdibleCategoryDescriptor({ category_group: 'fresh_food', slug: 'snacks-pack', name: 'Snacks' }), true);
  assert.equal(isEdibleCategoryDescriptor({ slug: 'vegetables', name: 'Vegetables' }), true);
  assert.equal(isEdibleCategoryDescriptor({ slug: 'beverages', name: 'Beverages' }), true);
  assert.equal(isEdibleCategoryDescriptor({ is_edible: false, category_group: 'retail', slug: 'electronics', name: 'Electronics' }), false);

  assert.equal(
    isEdibleCategorySlugInTree('custom-fresh', [
      { id: '1', name: 'Custom Fresh', slug: 'custom-fresh', item_count: 2, description: '', is_edible: true },
    ]),
    true
  );
});

test('SellerAddProductTab & SellerProductEditModal wire StorefrontPlacementCard, FreshFoodDetailsCard, and Hot Deals helper', () => {
  const placementSrc = fs.readFileSync(resolveFrontPath('src/components/seller/StorefrontPlacementCard.tsx'), 'utf-8');
  const freshSrc = fs.readFileSync(resolveFrontPath('src/components/seller/FreshFoodDetailsCard.tsx'), 'utf-8');
  const addSrc = fs.readFileSync(resolveFrontPath('src/components/seller/SellerAddProductTab.tsx'), 'utf-8');
  const editSrc = fs.readFileSync(resolveFrontPath('src/components/seller/SellerProductEditModal.tsx'), 'utf-8');
  const catalogSrc = fs.readFileSync(resolveFrontPath('src/components/seller/SellerCatalogTab.tsx'), 'utf-8');

  assert.match(placementSrc, /Storefront Target Sections/);
  assert.match(placementSrc, /Hot Deals requires an offer discount/);
  assert.match(freshSrc, /Fresh Food &amp; Produce Details|Fresh Food & Produce Details/);
  assert.match(freshSrc, /Prepared Fresh on Order/);
  assert.match(addSrc, /FreshFoodDetailsCard/);
  assert.match(editSrc, /StorefrontPlacementCard/);
  assert.match(editSrc, /FreshFoodDetailsCard/);
  assert.match(catalogSrc, /handleTogglePlacementFlag/);
  assert.match(catalogSrc, /Hot Deal/);
});

test('CategoryPage, ProductCard, CartDrawer, and CheckoutPage render fresh produce & perishable delivery features', () => {
  const catSrc = fs.readFileSync(resolveFrontPath('src/pages/categories/CategoryPage.tsx'), 'utf-8');
  const cardSrc = fs.readFileSync(resolveFrontPath('src/components/common/ProductCard.tsx'), 'utf-8');
  const cartSrc = fs.readFileSync(resolveFrontPath('src/components/modals/CartDrawer.tsx'), 'utf-8');
  const checkoutSrc = fs.readFileSync(resolveFrontPath('src/pages/checkout/CheckoutPage.tsx'), 'utf-8');

  assert.match(catSrc, /Fresh Food, Fruits &amp; Organic Produce/);
  assert.match(catSrc, /Nearby Fresh Stores &amp; Kitchens/);
  assert.match(catSrc, /100% Organic/);
  assert.match(catSrc, /Pure Veg/);
  assert.match(catSrc, /Under 30 Mins/);

  assert.match(cardSrc, /product\.unit_label/);
  assert.match(cardSrc, /Pure Veg/);
  assert.match(cartSrc, /Fresh \/ Perishable Delivery/);
  assert.match(checkoutSrc, /Leave at Door \/ Call on Arrival/);
});

test('SellerAddProductTab & ProductImageUploadGrid enforce compact 6-col grid, wrapping category pills, and consistent approval copy', () => {
  const addSrc = fs.readFileSync(resolveFrontPath('src/components/seller/SellerAddProductTab.tsx'), 'utf-8');
  const gridSrc = fs.readFileSync(resolveFrontPath('src/components/seller/ProductImageUploadGrid.tsx'), 'utf-8');
  const hookSrc = fs.readFileSync(resolveFrontPath('src/hooks/useSellerPortal.ts'), 'utf-8');

  // 1. Conditional Fresh Food section + explicit false check + default unselected dietary tags
  assert.equal(
    isEdibleCategorySlugInTree('book', [
      { id: '1', name: 'Book', slug: 'book', item_count: 0, description: '', is_edible: false, category_group: 'retail' },
      { id: '2', name: 'Food', slug: 'food', item_count: 0, description: '', is_edible: true, category_group: 'fresh_food' },
    ]),
    false
  );
  assert.equal(
    isEdibleCategorySlugInTree('food', [
      { id: '1', name: 'Book', slug: 'book', item_count: 0, description: '', is_edible: false, category_group: 'retail' },
      { id: '2', name: 'Food', slug: 'food', item_count: 0, description: '', is_edible: true, category_group: 'fresh_food' },
    ]),
    true
  );
  assert.match(addSrc, /setIsVeg\?\.\(null\)/);
  assert.match(addSrc, /setUnitLabel\?\.\(''\)/);
  assert.match(addSrc, /setPrepOrHarvestNote\?\.\(''\)/);
  assert.match(hookSrc, /useState<boolean \| null>\(null\)/);
  assert.match(hookSrc, /\.\.\.\(edibleFlag\s*\?/);

  // 2. Compact 6-slot image upload grid with uncropped preview
  assert.match(gridSrc, /grid-cols-2 sm:grid-cols-3 lg:grid-cols-6/);
  assert.match(gridSrc, /object-contain/);

  // 3. Clean multi-category pills without fixed-height scrollbar box
  assert.match(addSrc, /data-testid="multi-category-pills"/);
  assert.match(addSrc, /flex flex-wrap gap-2/);
  assert.doesNotMatch(addSrc, /max-h-32 overflow-y-auto/);

  // 4. Consistent top header approval/sync status copy
  assert.match(addSrc, /data-testid="seller-submission-status-badge"/);
  assert.doesNotMatch(addSrc, /t\('seller\.directSync'\)/);
  assert.match(addSrc, /Admin Approval Gate Active/);
});
