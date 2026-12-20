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

test('HomePage section order: Nearby Stores -> Nearby Products -> Popular Categories -> Trending Products -> New Arrivals -> Hot Deals (Top Brands removed)', () => {
  const homeContent = fs.readFileSync(
    resolveFrontPath('src/pages/home/HomePage.tsx'),
    'utf-8'
  );

  const nearbyStoresIdx = homeContent.indexOf('1. Nearby Stores Section');
  const nearbyProductsIdx = homeContent.indexOf('2. Nearby Products Section');
  const categoryIdx = homeContent.indexOf('<ShopByCategorySection');
  const trendingIdx = homeContent.indexOf('4. Trending Products Section');
  const newArrivalsIdx = homeContent.indexOf('5. New Arrivals Section');
  const hotDealsIdx = homeContent.indexOf('6. Hot Deals Section');

  assert.ok(nearbyStoresIdx !== -1, 'HomePage must render Section 1 Nearby Stores');
  assert.ok(nearbyProductsIdx !== -1, 'HomePage must render Section 2 Nearby Products');
  assert.ok(categoryIdx !== -1, 'HomePage must render Section 3 Popular Categories');
  assert.ok(trendingIdx !== -1, 'HomePage must render Section 4 Trending Products');
  assert.ok(newArrivalsIdx !== -1, 'HomePage must render Section 5 New Arrivals');
  assert.ok(hotDealsIdx !== -1, 'HomePage must render Section 6 Hot Deals');
  assert.equal(homeContent.indexOf('top-brands-section'), -1, 'HomePage must not render Top Brands section on customer storefront');

  assert.ok(
    nearbyStoresIdx < nearbyProductsIdx &&
      nearbyProductsIdx < categoryIdx &&
      categoryIdx < trendingIdx &&
      trendingIdx < newArrivalsIdx &&
      newArrivalsIdx < hotDealsIdx,
    'HomePage sections must render in exact 1->6 vertical order'
  );

  assert.ok(homeContent.includes('Explore All Stores') && homeContent.includes("t('home.exploreMaps')"));

  // Nearby Products dynamically recomputes on currentCoordinates & delivery radius
  assert.ok(
    homeContent.includes('dist.distanceKm <= maxRadius') &&
      homeContent.includes('a.distanceKm - b.distanceKm') &&
      homeContent.includes('[products, vendors, approvedStoreLookup, getDistanceToVendor, currentCoordinates]'),
    'Nearby Products must filter by delivery radius, sort ascending by distanceKm, and depend on currentCoordinates'
  );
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

test('Seller Add Product form includes Storefront Target Sections card and sends placement flags', () => {
  const addTabContent = fs.readFileSync(
    resolveFrontPath('src/components/seller/SellerAddProductTab.tsx'),
    'utf-8'
  );
  const placementCardContent = fs.readFileSync(
    resolveFrontPath('src/components/seller/StorefrontPlacementCard.tsx'),
    'utf-8'
  );
  const sellerHookContent = fs.readFileSync(
    resolveFrontPath('src/hooks/useSellerPortal.ts'),
    'utf-8'
  );

  assert.match(addTabContent, /StorefrontPlacementCard/);
  for (const title of ['Nearby Products', 'Trending Products', 'New Arrivals', 'Hot Deals']) {
    assert.ok(placementCardContent.includes(title), `StorefrontPlacementCard must render "${title}"`);
  }
  assert.ok(
    sellerHookContent.includes('show_in_nearby:') &&
      sellerHookContent.includes('is_trending:') &&
      sellerHookContent.includes('is_new_arrival:') &&
      sellerHookContent.includes('is_hot_deal:') &&
      sellerHookContent.includes('storefront_sections:'),
    'useSellerPortal must persist all four storefront target flags and storefront_sections'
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
      homePage.includes('flex flex-wrap items-center justify-between gap-3 w-full mb-4'),
    'Section headers must align actions right cleanly'
  );
  assert.equal(
    homePage.includes("t('home.hyperlocalBadge')"),
    false,
    'Nearby Stores header must not display the Hyperlocal Fulfillment badge'
  );
  assert.equal(
    homePage.includes("t('home.nearbyVendorsSub')"),
    false,
    'Nearby Stores header must not display the subtitle paragraph'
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

test('Advertising Banner section sits between Trending Products and New Arrivals and links to Admin Advertisements', () => {
  const homePage = fs.readFileSync(resolveFrontPath('src/pages/home/HomePage.tsx'), 'utf-8');
  const homeData = fs.readFileSync(resolveFrontPath('src/hooks/useHomeData.ts'), 'utf-8');
  const adminAdsTab = fs.readFileSync(
    resolveFrontPath('src/components/admin/AdminAdsTab.tsx'),
    'utf-8'
  );
  const adminHook = fs.readFileSync(resolveFrontPath('src/hooks/useAdminPortal.ts'), 'utf-8');

  const trendingIdx = homePage.indexOf('4. Trending Products Section');
  const betweenAdIdx = homePage.indexOf('arrivalsDealsAds.length > 0');
  const newArrivalsIdx = homePage.indexOf('5. New Arrivals Section');
  assert.ok(
    trendingIdx !== -1 &&
      betweenAdIdx !== -1 &&
      newArrivalsIdx !== -1 &&
      trendingIdx < betweenAdIdx &&
      betweenAdIdx < newArrivalsIdx,
    'Advertising banner section must render strictly between Trending Products and New Arrivals'
  );

  assert.ok(homeData.includes("placement === 'homepage_between_arrivals_deals'"));
  assert.ok(homeData.includes('arrivalsDealsAds'));
  assert.ok(
    adminAdsTab.includes('value="homepage_between_arrivals_deals"') &&
      adminAdsTab.includes('Between Trending Products')
  );
  assert.ok(adminHook.includes("useState('homepage_between_arrivals_deals')"));
});
