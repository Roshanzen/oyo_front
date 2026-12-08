import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('ProductCard hides all stock count and low-stock overlays while preserving card spacing and footer states', () => {
  const source = fs.readFileSync(
    resolveFrontPath('src/components/common/ProductCard.tsx'),
    'utf-8'
  );

  // Stock count / availability badge overlays must not appear on ProductCard
  assert.doesNotMatch(source, /common\.outOfStock/);
  assert.doesNotMatch(source, /common\.onlyLeft/);
  assert.doesNotMatch(source, /common\.inStock/);

  // Delivery ETA pill, discount badge, wishlist heart, and Sold Out / + ADD footer states remain intact
  assert.match(source, /distanceInfo\?\.etaText/);
  assert.match(source, /pdp\.offBadge/);
  assert.match(source, /common\.soldOut/);
  assert.match(source, /common\.add/);

  // Text stack uses gap-1.5, title preserves min-h-[2.5rem] alignment, footer uses pt-2 mt-auto
  assert.match(source, /flex-1 flex flex-col gap-1\.5/);
  assert.match(source, /line-clamp-2 min-h-\[2\.5rem\]/);
  assert.match(source, /pt-2 border-t border-slate-100 mt-auto/);
});

test('ProductDetailPage continues displaying stock availability and remaining count', () => {
  const detailSource = fs.readFileSync(
    resolveFrontPath('src/pages/products/ProductDetailPage.tsx'),
    'utf-8'
  );

  assert.match(detailSource, /common\.outOfStock/);
  assert.match(detailSource, /common\.inStock/);
  assert.match(detailSource, /common\.onlyLeft/);
  assert.match(detailSource, /remainingStock/);
});
