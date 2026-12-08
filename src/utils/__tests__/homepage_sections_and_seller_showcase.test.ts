import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

function resolveRepoPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), '..', relPath);
}

test('HomePage section order: Nearby Products -> Popular Categories -> Trending Products -> Nearby Stores', () => {
  const homeContent = fs.readFileSync(
    resolveFrontPath('src/pages/home/HomePage.tsx'),
    'utf-8'
  );

  const nearbyProductsIdx = homeContent.indexOf('1. Nearby Products Section');
  const categoryIdx = homeContent.indexOf('<ShopByCategorySection');
  const trendingIdx = homeContent.indexOf('3. Trending Products Section');
  const nearbyStoresIdx = homeContent.indexOf('Dedicated Store Discovery: Nearby Stores');

  assert.ok(nearbyProductsIdx !== -1, 'HomePage must render Section 1 Nearby Products');
  assert.ok(categoryIdx !== -1, 'HomePage must render ShopByCategorySection');
  assert.ok(trendingIdx !== -1, 'HomePage must render Section 2 Trending Products');
  assert.ok(nearbyStoresIdx !== -1, 'HomePage must keep Nearby Stores in store-discovery position');

  assert.ok(
    nearbyProductsIdx < categoryIdx && categoryIdx < trendingIdx && trendingIdx < nearbyStoresIdx,
    'HomePage must order sections: Nearby Products -> Popular Categories -> Trending Products -> Nearby Stores'
  );

  // Nearby Products dynamically recomputes on currentCoordinates & delivery radius
  assert.ok(
    homeContent.includes('dist.distanceKm <= maxRadius') &&
      homeContent.includes('a.distanceKm - b.distanceKm') &&
      homeContent.includes('[products, vendors, approvedStoreLookup, getDistanceToVendor, currentCoordinates]'),
    'Nearby Products must filter by delivery radius, sort ascending by distanceKm, and depend on currentCoordinates'
  );

  // Duplicate showcase clutter removed from HomePage
  for (const removedTitle of [
    'home.bestSellersTitle',
    'home.freshArrivalsTitle',
    'home.recommendedTitle',
    'home.dailyEssentialsTitle',
    'home.topDealsTitle',
  ]) {
    assert.equal(
      homeContent.includes(removedTitle),
      false,
      `HomePage must not render redundant showcase section ${removedTitle}`
    );
  }
});

test('ProductCard renders store name, distance km, and delivery ETA', () => {
  const cardContent = fs.readFileSync(
    resolveFrontPath('src/components/common/ProductCard.tsx'),
    'utf-8'
  );

  assert.ok(cardContent.includes('product.store_name || product.vendor?.name'));
  assert.ok(cardContent.includes('distanceInfo?.distanceText'));
  assert.ok(cardContent.includes('distanceInfo?.etaText'));
  assert.ok(cardContent.includes('product.is_organic === true'));
});

test('Seller Add Product form omits manual Showcase Placement buttons and sends empty sections arrays', () => {
  const addTabContent = fs.readFileSync(
    resolveFrontPath('src/components/seller/SellerAddProductTab.tsx'),
    'utf-8'
  );
  const sellerHookContent = fs.readFileSync(
    resolveFrontPath('src/hooks/useSellerPortal.ts'),
    'utf-8'
  );

  assert.equal(
    addTabContent.includes('seller.placementSections'),
    false,
    'SellerAddProductTab must not render Showcase Placement Sections label'
  );
  for (const key of ['fresh_arrivals', 'best_sellers', 'top_deals', 'trending', 'recommended']) {
    assert.equal(
      addTabContent.includes(key),
      false,
      `SellerAddProductTab must not render manual placement toggle "${key}"`
    );
  }

  assert.ok(
    sellerHookContent.includes('sections: []') &&
      sellerHookContent.includes('showcase_sections: []'),
    'useSellerPortal createSellerProduct payload must send sections: [] and showcase_sections: []'
  );
});

test('useHomeData requests popularity ordering, filters in-stock products, and sorts trending by order_count then created_at', () => {
  const homeDataContent = fs.readFileSync(
    resolveFrontPath('src/hooks/useHomeData.ts'),
    'utf-8'
  );

  assert.ok(
    homeDataContent.includes("ordering: 'popularity'"),
    'useHomeData must fetch products with ordering: popularity'
  );
  assert.ok(
    homeDataContent.includes('order_count') && homeDataContent.includes('inStockProducts'),
    'useHomeData must filter in-stock products and sort trending by order_count'
  );
});

test('Backend serializers and views enforce approved active stores and expose delivery radius and order_count', () => {
  const vendorSerializer = fs.readFileSync(
    resolveRepoPath('backend/apps/vendors/serializers.py'),
    'utf-8'
  );
  const productSerializer = fs.readFileSync(
    resolveRepoPath('backend/apps/catalogue/serializers.py'),
    'utf-8'
  );
  const productViews = fs.readFileSync(
    resolveRepoPath('backend/apps/catalogue/views.py'),
    'utf-8'
  );

  assert.ok(
    vendorSerializer.includes('stores.filter(is_active=True).exists()') &&
      vendorSerializer.includes('max_local_delivery_km'),
    'PublicVendorSerializer must expose is_online and max_local_delivery_km'
  );
  assert.equal(
    vendorSerializer.includes("['Organic', 'Farm Fresh', 'Fast Delivery']"),
    false,
    'PublicVendorSerializer must not return hardcoded Organic/Farm Fresh fallback tags'
  );
  assert.ok(
    productViews.includes("vendor__status='APPROVED'") &&
      productViews.includes('store__is_active=True'),
    'PublicProductListView must filter active stores with approved vendors'
  );
  assert.ok(
    productSerializer.includes("'max_local_delivery_km'") &&
      productSerializer.includes("ret['order_count']"),
    'ProductListSerializer must expose vendor max_local_delivery_km and order_count'
  );
});

test('Translations expose Nearby Products and Nearby Stores titles cleanly in EN and NE', () => {
  const translations = fs.readFileSync(
    resolveFrontPath('src/i18n/translations.ts'),
    'utf-8'
  );

  assert.ok(translations.includes("'home.nearbyProductsTitle': 'Nearby Products'"));
  assert.ok(translations.includes("'home.nearbyProductsTitle': 'नजिकैका सामानहरू'"));
  assert.ok(translations.includes("'home.nearbyVendorsTitle': 'Nearby Stores'"));
  assert.ok(translations.includes("'home.nearbyVendorsTitle': 'नजिकैका पसलहरू'"));
});

test('Homepage section headers remove circular header arrows and flush-align action links right', () => {
  const productSection = fs.readFileSync(
    resolveFrontPath('src/components/common/ProductSection.tsx'),
    'utf-8'
  );
  const categorySection = fs.readFileSync(
    resolveFrontPath('src/components/home/ShopByCategorySection.tsx'),
    'utf-8'
  );
  const homePage = fs.readFileSync(
    resolveFrontPath('src/pages/home/HomePage.tsx'),
    'utf-8'
  );

  assert.equal(
    productSection.includes('Desktop Navigation Arrows'),
    false,
    'ProductSection must remove circular header arrow buttons beside See All'
  );
  assert.equal(
    homePage.includes('Desktop Navigation Arrows'),
    false,
    'HomePage Nearby Stores header must remove circular header arrow buttons'
  );
  assert.ok(
    productSection.includes('flex items-center justify-between w-full gap-4 mb-4') &&
      categorySection.includes('flex items-center justify-between w-full gap-4 mb-4') &&
      homePage.includes('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between w-full mb-4 sm:mb-5'),
    'Section headers must align actions right and stack Nearby Stores cleanly on mobile'
  );
});

test('Nearby Stores mobile header stacks cleanly and Ai Assistant clears View Basket bar', () => {
  const homePage = fs.readFileSync(resolveFrontPath('src/pages/home/HomePage.tsx'), 'utf-8');
  const concierge = fs.readFileSync(
    resolveFrontPath('src/components/layout/ChatConcierge.tsx'),
    'utf-8'
  );

  assert.ok(homePage.includes('whitespace-nowrap') && homePage.includes('w-full sm:w-auto'));
  assert.ok(homePage.includes('dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800'));
  assert.ok(
    concierge.includes("hasFloatingBasket ? 'bottom-36 md:bottom-6' : 'bottom-20 md:bottom-6'"),
    'ChatConcierge floating avatar must shift upward to bottom-36 when floating basket bar is active'
  );
});
