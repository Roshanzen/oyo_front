import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  normalizeNepalPhone,
  formatNepalPhoneDisplay,
  getTelHref,
  getWhatsAppHref,
} from '../phoneFormatter';
import {
  resolveMediaUrl,
  resolveOptionalMediaUrl,
  MEDIA_FALLBACK_PLACEHOLDER,
} from '../mediaUrl';

test('Phone helper normalizes Nepal numbers and rejects fake placeholders', () => {
  assert.equal(normalizeNepalPhone('+977 980-1234567'), '9801234567');
  assert.equal(normalizeNepalPhone('9841234567'), '9841234567');
  assert.equal(normalizeNepalPhone('9800000000'), null);
  assert.equal(normalizeNepalPhone('+977 980-0000000'), null);
  assert.equal(normalizeNepalPhone('+977-1-5544332'), null);
  assert.equal(normalizeNepalPhone(''), null);

  assert.equal(formatNepalPhoneDisplay('9801234567'), '+977 980-1234567');
  assert.equal(getTelHref('9801234567'), 'tel:+9779801234567');
  assert.equal(
    getWhatsAppHref('+977 980-1234567', 'Hello'),
    'https://wa.me/9779801234567?text=Hello'
  );
  assert.equal(getWhatsAppHref('9800000000'), null);
  assert.equal(getTelHref(null), null);
});

test('ProductDetailPage hides fake fallback phone numbers', () => {
  const pdpContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/products/ProductDetailPage.tsx'),
    'utf-8'
  );
  assert.equal(pdpContent.includes('9800000000'), false);
  assert.equal(pdpContent.includes('980-0000000'), false);
  assert.ok(pdpContent.includes('getWhatsAppHref'));
  assert.ok(pdpContent.includes('getTelHref'));
});

test('resolveMediaUrl maps uploads/* and /uploads/* to /media/uploads/* and handles empty fallback', () => {
  assert.equal(resolveMediaUrl(null), MEDIA_FALLBACK_PLACEHOLDER);
  assert.equal(resolveMediaUrl('   '), MEDIA_FALLBACK_PLACEHOLDER);
  assert.equal(resolveOptionalMediaUrl(''), null);

  assert.equal(
    resolveMediaUrl('https://cdn.example.com/product.webp'),
    'https://cdn.example.com/product.webp'
  );
  assert.equal(
    resolveMediaUrl('uploads/honey_5.webp'),
    '/media/uploads/honey_5.webp'
  );
  assert.equal(
    resolveMediaUrl('/uploads/honey_5.webp'),
    '/media/uploads/honey_5.webp'
  );
  assert.equal(
    resolveMediaUrl('/media/uploads/honey_5.webp'),
    '/media/uploads/honey_5.webp'
  );
  assert.equal(
    resolveMediaUrl('documents/license.pdf'),
    '/media/documents/license.pdf'
  );
  assert.equal(
    resolveMediaUrl('/uploads/honey_5.webp', 'https://api.oyopasal.com/api/v1'),
    'https://api.oyopasal.com/media/uploads/honey_5.webp'
  );
  assert.equal(
    resolveMediaUrl('/media/documents/license.pdf', 'https://api.oyopasal.com/api/v1'),
    'https://api.oyopasal.com/media/documents/license.pdf'
  );
});

test('useCheckout guards empty cart before calling checkout validate endpoint', () => {
  const hookContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useCheckout.ts'),
    'utf-8'
  );
  assert.ok(
    hookContent.includes('!cart || !Array.isArray(cart.items) || cart.items.length === 0'),
    'Must bail out and clear error when cart is empty before hitting /checkout/validate/'
  );
  assert.ok(
    hookContent.includes('[Checkout Validate]'),
    'Must log specific DRF 400 validation errors clearly'
  );
});
