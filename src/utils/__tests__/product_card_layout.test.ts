import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('ProductCard shows real dynamic stock, hides hardcoded 12/4.8 fallbacks, and preserves ETA and footer states', () => {
  const source = fs.readFileSync(
    resolveFrontPath('src/components/common/ProductCard.tsx'),
    'utf-8'
  );

  // Must not hardcode fake 12 review count or 4.8 rating or legacy badge keys
  assert.doesNotMatch(source, /\|\|\s*12\b/);
  assert.doesNotMatch(source, /\|\|\s*4\.8\b/);
  assert.doesNotMatch(source, /common\.outOfStock/);
  assert.doesNotMatch(source, /common\.onlyLeft/);
  assert.doesNotMatch(source, /common\.inStock/);

  // Real dynamic stock + delivery ETA, discount badge, wishlist heart, and Sold Out / + ADD footer states remain intact
  assert.match(source, /data-testid="product-card-stock"/);
  assert.match(source, /product\.stock\s*>\s*0\s*\?\s*`\$\{product\.stock\} in stock`/);
  assert.match(source, /distanceInfo\?\.etaText/);
  assert.match(source, /pdp\.offBadge/);
  assert.match(source, /common\.soldOut/);
  assert.match(source, /common\.add/);

  // Text stack uses gap-1.5, title preserves 2-line min-h-[2.75rem], bottom metadata + footer pinned together via mt-auto
  assert.match(source, /flex-1 flex flex-col gap-1\.5/);
  assert.match(source, /line-clamp-2 min-h-\[2\.75rem\]/);
  assert.match(source, /data-testid="product-card-bottom-group"/);
  assert.match(source, /className="mt-auto pt-1 flex flex-col gap-1\.5"/);
  assert.match(source, /pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 min-h-\[2\.75rem\]/);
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
