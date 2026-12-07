import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP_CONFIG } from '../../config/appConfig';
import { isValidNepalMobile } from '../phoneFormatter';

test('Admin Isolation 1: App.tsx hides Customer Header on /admin and /seller routes', () => {
  const appContent = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
  assert.ok(appContent.includes("location.pathname.startsWith('/admin')"));
  assert.ok(appContent.includes("location.pathname.startsWith('/seller')"));
  assert.ok(appContent.includes('{!hideStorefrontHeader && ('));
});

test('Admin Isolation 2: Customer profile dropdown removes Admin and Seller cross-portal links', () => {
  const menuContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/header/UserMenuDropdown.tsx'),
    'utf-8'
  );
  assert.equal(menuContent.includes('to="/admin"'), false, 'Customer dropdown must not link to /admin');
  assert.equal(menuContent.includes('to="/seller"'), false, 'Customer dropdown must not link to /seller');
  assert.equal(
    menuContent.includes('sellerMerchantAccess'),
    false,
    'Customer dropdown must omit Seller & Merchant Access block'
  );
  assert.ok(menuContent.includes('/account?tab=orders'));
  assert.ok(menuContent.includes('/account?tab=profile'));
});

test('Admin Isolation 3: Admin auth token storage key is isolated from Customer and Vendor keys', () => {
  assert.strictEqual(APP_CONFIG.STORAGE_KEYS.ADMIN_TOKEN, 'oyopasal_admin_token');
  assert.notStrictEqual(APP_CONFIG.STORAGE_KEYS.ADMIN_TOKEN, APP_CONFIG.STORAGE_KEYS.CUSTOMER_AUTH);
  assert.notStrictEqual(APP_CONFIG.STORAGE_KEYS.ADMIN_TOKEN, APP_CONFIG.STORAGE_KEYS.VENDOR_AUTH);

  const adminHookContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useAdminPortal.ts'), 'utf-8');
  assert.ok(adminHookContent.includes('loginAdmin'));
  assert.ok(adminHookContent.includes('logoutAdmin'));
  assert.equal(adminHookContent.includes('loginCustomer'), false);
});

test('Delivery Phone 4: Nepal mobile validator enforces 10-digit 98/97 format', () => {
  assert.equal(isValidNepalMobile('9841223344'), true);
  assert.equal(isValidNepalMobile('+977 9741-223344'), true);
  assert.equal(isValidNepalMobile('9800000000'), false);
  assert.equal(isValidNepalMobile('123456'), false);
  assert.equal(isValidNepalMobile(''), false);

  const checkoutPage = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/checkout/CheckoutPage.tsx'),
    'utf-8'
  );
  assert.ok(checkoutPage.includes('checkout-delivery-phone'));

  const dispatchTab = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/seller/SellerOrdersTab.tsx'),
    'utf-8'
  );
  assert.ok(dispatchTab.includes('getTelHref(ord.customer_phone)'));
  assert.ok(dispatchTab.includes('getWhatsAppHref'));
});
