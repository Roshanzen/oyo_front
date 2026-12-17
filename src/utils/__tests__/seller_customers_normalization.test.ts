import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeSellerCustomer, normalizeSellerCustomersResponse } from '../sellerCustomerNormalizer';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('normalizeSellerCustomer handles missing/undefined complaints, orders, and legacy backend field names', () => {
  const incomplete = normalizeSellerCustomer({
    customer_id: 'cust-1',
    name: 'Sita Sharma',
    orders_count: 2,
    is_repeat: true,
    total_spent: '1450.5',
    recent_orders: [
      { sub_order_number: 'SUB-101', status: 'DELIVERED', amount: 1450.5, created_at: '2026-12-01T10:00:00Z' },
    ],
  });

  assert.equal(incomplete.customer_id, 'cust-1');
  assert.equal(incomplete.full_name, 'Sita Sharma');
  assert.equal(incomplete.order_count, 2);
  assert.equal(incomplete.is_repeat_customer, true);
  assert.equal(incomplete.total_spent, 1450.5);
  assert.equal(Array.isArray(incomplete.complaints), true);
  assert.equal(incomplete.complaints.length, 0);
  assert.equal(incomplete.orders.length, 1);
  assert.equal(incomplete.orders[0].order_number, 'SUB-101');
  assert.equal(incomplete.orders[0].total, 1450.5);
});

test('normalizeSellerCustomersResponse safely handles null/undefined arrays, sparse records, and top-level complaints mapping', () => {
  const payload = normalizeSellerCustomersResponse({
    customers: [
      null,
      undefined,
      {
        customer_id: 'c-2',
        email: 'buyer@example.com',
        complaints: undefined,
        orders: undefined,
      },
    ],
    complaints: [
      {
        id: 'rev-1',
        customer_id: 'c-2',
        product_name: 'Organic Apple',
        rating: 2,
        comment: 'Slightly bruised',
      },
    ],
  });

  assert.equal(payload.customers.length, 1);
  const cust = payload.customers[0];
  assert.equal(cust.full_name, 'Customer');
  assert.equal(cust.email, 'buyer@example.com');
  assert.equal(cust.orders.length, 0);
  assert.equal(cust.complaints.length, 1);
  assert.equal(cust.complaints[0].product_name, 'Organic Apple');
});

test('SellerCustomersTab validates array properties with Array.isArray before accessing length or mapping', () => {
  const source = fs.readFileSync(
    resolveFrontPath('src/components/seller/SellerCustomersTab.tsx'),
    'utf-8'
  );

  assert.match(source, /Array\.isArray\(c\?\.orders\)/);
  assert.match(source, /Array\.isArray\(c\?\.complaints\)/);
  assert.match(source, /normalizeSellerCustomersResponse/);
  assert.match(source, /data-testid="seller-customers-import-btn"/);
  assert.match(source, /importSellerCustomers/);
});

test('StoreProfileSetupTab includes Search Location and Use My GPS tabs for Store Google/Map location', () => {
  const storeTabSrc = fs.readFileSync(
    resolveFrontPath('src/components/seller/StoreProfileSetupTab.tsx'),
    'utf-8'
  );
  assert.match(storeTabSrc, /data-testid="store-location-tab-search"/);
  assert.match(storeTabSrc, /data-testid="store-location-tab-gps"/);
  assert.match(storeTabSrc, /geocodingService\.searchAddress/);
  assert.match(storeTabSrc, /useNativeGeolocation/);
  assert.match(storeTabSrc, /data-testid="store-location-confirm-gps-btn"/);
});
