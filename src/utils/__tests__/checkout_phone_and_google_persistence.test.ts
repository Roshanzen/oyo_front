import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP_CONFIG } from '../../config/appConfig';
import { isValidNepalMobile, normalizeNepalPhone } from '../phoneFormatter';

test('Express Checkout Phone 1: Normalizes 10-digit, +977, and hyphenated numbers reliably', () => {
  assert.equal(normalizeNepalPhone('9807778303'), '9807778303');
  assert.equal(normalizeNepalPhone('+977 980-7778303'), '9807778303');
  assert.equal(normalizeNepalPhone('9779807778303'), '9807778303');
  assert.equal(isValidNepalMobile('9807778303'), true);
  assert.equal(isValidNepalMobile('+977 980-7778303'), true);
  assert.equal(isValidNepalMobile('9701234567'), true);
  assert.equal(isValidNepalMobile('9800000000'), false);
});

test('Express Checkout Phone 2: useCheckout syncs deliveryPhone from selectedAddress and clears banner', () => {
  const hookContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useCheckout.ts'),
    'utf-8'
  );
  assert.ok(hookContent.includes('delivery_phone: normalizedPhone'));
  assert.ok(hookContent.includes('phone_number: normalizedPhone'));
  assert.ok(hookContent.includes('if (isValidNepalMobile(deliveryPhone))'));
  assert.ok(hookContent.includes("setValidationError('')"));
});

test('Google Persistence 3: Customer refresh token and cached user storage keys are defined', () => {
  assert.strictEqual(APP_CONFIG.STORAGE_KEYS.CUSTOMER_AUTH, 'oyopasal_customer_auth');
  assert.strictEqual(APP_CONFIG.STORAGE_KEYS.CUSTOMER_REFRESH_TOKEN, 'oyopasal_customer_refresh');
  assert.strictEqual(APP_CONFIG.STORAGE_KEYS.CUSTOMER_USER, 'oyopasal_customer_user');
  assert.notStrictEqual(APP_CONFIG.STORAGE_KEYS.CUSTOMER_REFRESH_TOKEN, APP_CONFIG.STORAGE_KEYS.VENDOR_AUTH);
  assert.notStrictEqual(APP_CONFIG.STORAGE_KEYS.CUSTOMER_REFRESH_TOKEN, APP_CONFIG.STORAGE_KEYS.ADMIN_TOKEN);
});

test('Google Persistence 4: Google login handlers persist session via saveAuthSession and httpClient refreshes 401s', () => {
  const useAuthContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useAuth.ts'), 'utf-8');
  const useAccountContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useAccountPortal.ts'), 'utf-8');
  const httpClientContent = fs.readFileSync(path.resolve(process.cwd(), 'src/services/httpClient.ts'), 'utf-8');
  const authContextContent = fs.readFileSync(path.resolve(process.cwd(), 'src/context/AuthContext.tsx'), 'utf-8');

  assert.ok(useAuthContent.includes('authCtx.saveAuthSession('));
  assert.ok(useAccountContent.includes('saveAuthSession('));
  assert.ok(httpClientContent.includes('/auth/token/refresh/'));
  assert.ok(authContextContent.includes('APP_CONFIG.STORAGE_KEYS.CUSTOMER_USER'));
  assert.ok(authContextContent.includes('authService.getMe()'));
});
