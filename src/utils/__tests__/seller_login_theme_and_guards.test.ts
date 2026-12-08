import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createTranslator, TRANSLATIONS } from '../../i18n/translations';
import { isUserVendor } from '../roleUtils';
import { UserProfile, Vendor } from '../../types';

test('slogin.passLabel, slogin.signIn, and slogin.signin resolve to clean UI strings without raw keys', () => {
  const tEn = createTranslator('en');
  assert.equal(tEn('slogin.passLabel'), 'Password');
  assert.equal(tEn('slogin.signIn'), 'Sign In');
  assert.equal(tEn('slogin.signin'), 'Sign In');

  const tNe = createTranslator('ne');
  assert.notEqual(tNe('slogin.passLabel'), 'slogin.passLabel');
  assert.notEqual(tNe('slogin.signIn'), 'slogin.signIn');
  assert.ok(TRANSLATIONS.ne['slogin.passLabel'].length > 0);
  assert.ok(TRANSLATIONS.ne['slogin.signIn'].length > 0);
});

test('SellerRoute allows explicit authenticated seller token even when customer user is also present', () => {
  const sellerRouteSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/routes/SellerRoute.tsx'),
    'utf-8'
  );
  assert.match(sellerRouteSource, /httpClient\.getSellerToken\(\)/);
  assert.match(sellerRouteSource, /hasExplicitSellerAuth \|\| isUserVendor\(user, currentSeller\)/);

  // Role isolation helper still prevents unauthenticated leaked SELLER_SESSION from elevating pure customers
  const customerUser = { id: 'c1', role: 'CUSTOMER', has_vendor_access: false } as UserProfile;
  const foreignSeller = { id: 'v1', name: 'Alice Fashion store' } as Vendor;
  assert.equal(isUserVendor(customerUser, foreignSeller), false);
});

test('ThemeContext provides safe light theme fallback outside ThemeProvider and seller components guard arrays', () => {
  const themeCtxSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/context/ThemeContext.tsx'),
    'utf-8'
  );
  assert.match(themeCtxSource, /DEFAULT_THEME_CONTEXT/);
  assert.match(themeCtxSource, /return useContext\(ThemeContext\) \?\? DEFAULT_THEME_CONTEXT/);

  const sellerModalSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/modals/SellerDashboardModal.tsx'),
    'utf-8'
  );
  assert.match(sellerModalSource, /const safeOrders = Array\.isArray\(allOrders\)/);
  assert.match(sellerModalSource, /const safeDashboardProducts = Array\.isArray\(dashboardData\?\.products\)/);

  const sellerPortalSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/seller/SellerPortalPage.tsx'),
    'utf-8'
  );
  assert.match(sellerPortalSource, /const safeProducts = Array\.isArray\(s\.sellerProducts\)/);
  assert.match(sellerPortalSource, /const safeOrders = Array\.isArray\(s\.sellerOrders\)/);
  assert.match(sellerPortalSource, /const safeReviews = Array\.isArray\(s\.sellerReviews\)/);
});
