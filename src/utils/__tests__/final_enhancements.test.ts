import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeSellerCustomersResponse } from '../sellerCustomerNormalizer';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('normalizeSellerCustomersResponse safely normalizes CRM fields and preserves optional strings cleanly', () => {
  const payload = normalizeSellerCustomersResponse({
    count: 2,
    repeat_count: 1,
    customers: [
      {
        customer_id: 'c-1',
        full_name: 'Sita Sharma',
        email: '',
        phone: null,
        delivery_address: '',
        registration_date: null,
        order_count: 2,
        total_spent: 1500,
        recent_orders: null,
      },
      {
        customer_id: 'c-2',
        full_name: 'Ram Rai',
        email: 'ram@example.com',
        phone: '9841000000',
        delivery_address: 'Patan, Lalitpur',
        registration_date: '2026-01-10T00:00:00Z',
        order_count: 1,
        total_spent: 500,
      },
    ],
  });

  assert.equal(payload.customers.length, 2);
  assert.equal(payload.customers[0].email, '');
  assert.equal(payload.customers[0].phone, '');
  assert.equal(payload.customers[0].delivery_address, '');
  assert.equal(payload.customers[0].registration_date, null);
  assert.deepEqual(payload.customers[0].orders, []);

  assert.equal(payload.customers[1].delivery_address, 'Patan, Lalitpur');
  assert.equal(payload.customers[1].registration_date, '2026-01-10T00:00:00Z');

  const crmTabSrc = fs.readFileSync(resolveFrontPath('src/components/seller/SellerCustomersTab.tsx'), 'utf-8');
  assert.match(crmTabSrc, /Not provided/);
});

test('LocationContext never substitutes hardcoded Kathmandu fallback when customer location is unset', () => {
  const src = fs.readFileSync(resolveFrontPath('src/context/LocationContext.tsx'), 'utf-8');
  assert.match(src, /const effectiveCustomerCoords = customerCoordinates;/);
  assert.doesNotMatch(src, /customerCoordinates \?\? \(isValidCoordinatePair\(currentCoordinates\)/);
});

test('LocationModal previews GPS and search results until explicit Confirm', () => {
  const src = fs.readFileSync(resolveFrontPath('src/components/modals/LocationModal.tsx'), 'utf-8');
  const gpsBlock = src.slice(src.indexOf('const handleUseGPS'), src.indexOf('const handleSelectZone'));
  assert.doesNotMatch(gpsBlock, /setCustomerLocation\(/);
  assert.match(src, /data-testid="location-gps-confirm-btn"/);
});

test('PromotionalCarousel increases hero height proportionally, HomePage removes Top Brands, and ShopByCategorySection matches ProductSection carousel', () => {
  const carouselSrc = fs.readFileSync(resolveFrontPath('src/components/common/PromotionalCarousel.tsx'), 'utf-8');
  assert.match(carouselSrc, /h-\[280px\] sm:h-\[360px\] lg:h-\[calc\(100vh-340px\)\]/);
  assert.match(carouselSrc, /object-cover object-center/);

  const homeSrc = fs.readFileSync(resolveFrontPath('src/pages/home/HomePage.tsx'), 'utf-8');
  assert.doesNotMatch(homeSrc, /data-testid="top-brands-section"/);
  assert.doesNotMatch(homeSrc, /Top Brands/);

  const catSrc = fs.readFileSync(resolveFrontPath('src/components/home/ShopByCategorySection.tsx'), 'utf-8');
  assert.match(catSrc, /rounded-xl/);
  assert.doesNotMatch(catSrc, /grid-rows-2/);
  assert.match(catSrc, /absolute -left-3\.5 top-1\/2 -translate-y-1\/2/);
  assert.match(catSrc, /absolute -right-3\.5 top-1\/2 -translate-y-1\/2/);
  assert.match(catSrc, /ChevronLeft/);
  assert.match(catSrc, /ChevronRight/);
});

test('Become a Seller entry point opens Seller Login while keeping /seller/apply', () => {
  const modalSrc = fs.readFileSync(resolveFrontPath('src/components/modals/BecomeSellerModal.tsx'), 'utf-8');
  assert.match(modalSrc, /Seller Login/);
  assert.match(modalSrc, /loginAsSeller/);
  assert.match(modalSrc, /\/seller\/apply/);

  const routesSrc = fs.readFileSync(resolveFrontPath('src/routes/AppRoutes.tsx'), 'utf-8');
  assert.match(routesSrc, /path="\/become-seller" element=\{<BecomeSellerLoginPage \/>\}/);
  assert.match(routesSrc, /path="\/seller\/apply" element=\{<BecomeSellerPage \/>\}/);
});

test('ProductDetailPage has 3 tabs and exact 4 recommendation sections in order', () => {
  const pdpSrc = fs.readFileSync(resolveFrontPath('src/pages/products/ProductDetailPage.tsx'), 'utf-8');
  assert.match(pdpSrc, /'description' \| 'specifications' \| 'reviews'/);

  const idxFbt = pdpSrc.indexOf('Frequently Bought Together');
  const idxStore = pdpSrc.indexOf('More Products from Same Store');
  const idxSim = pdpSrc.indexOf('Similar Items');
  const idxLike = pdpSrc.indexOf('You might also like');
  assert.ok(idxFbt > 0 && idxStore > idxFbt && idxSim > idxStore && idxLike > idxSim);
});
