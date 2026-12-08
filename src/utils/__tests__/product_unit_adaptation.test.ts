import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getCategoryUnitProfile,
  isGenericOrGroceryUnit,
  resolveProductCardUnitLabel,
} from '../productUnit';

test('resolveProductCardUnitLabel preserves grocery/beverage units and strips generic/grocery units on non-grocery categories', () => {
  // Grocery & Beverages keep real weight/volume/pack
  assert.equal(
    resolveProductCardUnitLabel({ unit: '500g', category: { id: '1', name: 'Vegetables', slug: 'vegetables' } }),
    '500g'
  );
  assert.equal(
    resolveProductCardUnitLabel({ unit: '750ml', category: { id: '2', name: 'Liquor', slug: 'liquor' } }),
    '750ml'
  );
  assert.equal(
    resolveProductCardUnitLabel({ unit: '1L', category: { id: '3', name: 'Dairy', slug: 'dairy' } }),
    '1L'
  );
  assert.equal(
    resolveProductCardUnitLabel({ unit: '2 kg', category: { id: '4', name: 'Groceries', slug: 'groceries' } }),
    '2 kg'
  );

  // Non-grocery strips generic/grocery units
  for (const slug of ['fashion', 'clothing', 'consumer-electronics', 'books', 'bike-parts', 'handicrafts-art']) {
    for (const badUnit of ['250g', '500g', 'kg', 'ml', '1L', 'Pack of 1', 'piece', 'Standard', '']) {
      assert.equal(
        resolveProductCardUnitLabel({
          unit: badUnit,
          category: { id: 'x', name: slug, slug },
        }),
        null,
        `Expected ${badUnit} on ${slug} to return null`
      );
    }
  }

  // Non-grocery keeps real variant labels (available_sizes / variant / custom spec)
  assert.equal(
    resolveProductCardUnitLabel({
      unit: 'Pack of 1',
      category: { id: 'f1', name: 'Fashion', slug: 'fashion' },
      available_sizes: ['M', 'L', 'XL'],
    }),
    'M / L / XL'
  );
  assert.equal(
    resolveProductCardUnitLabel({
      unit: '2nd Edition',
      category: { id: 'b1', name: 'Books', slug: 'books' },
    }),
    '2nd Edition'
  );
});

test('getCategoryUnitProfile adapts presets cleanly by category type', () => {
  const grocery = getCategoryUnitProfile('fruits-vegetables');
  assert.equal(grocery.mode, 'grocery');
  assert.ok(grocery.presets.includes('750ml'));
  assert.ok(grocery.presets.includes('1L'));
  assert.ok(grocery.presets.includes('Packet'));

  const fashion = getCategoryUnitProfile('fashion');
  assert.equal(fashion.mode, 'fashion');
  assert.deepEqual(fashion.presets, ['S', 'M', 'L', 'XL', 'Free Size']);

  const electronics = getCategoryUnitProfile('consumer-electronics');
  assert.equal(electronics.mode, 'general');
  assert.deepEqual(electronics.presets, []);
  assert.equal(electronics.required, false);
});

test('Seller form defaults and ProductCard use blank/optional unit handling', () => {
  const hookSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useSellerPortal.ts'),
    'utf-8'
  );
  assert.match(hookSource, /const \[unit, setUnit\] = useState\(''\)/);

  const tabSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/seller/SellerAddProductTab.tsx'),
    'utf-8'
  );
  assert.match(tabSource, /getCategoryUnitProfile/);
  assert.doesNotMatch(tabSource, /PRESET_UNITS/);

  const cardSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/ProductCard.tsx'),
    'utf-8'
  );
  assert.match(cardSource, /resolveProductCardUnitLabel/);
  assert.doesNotMatch(cardSource, /product\.unit \|\| 'Standard'/);
  assert.equal(isGenericOrGroceryUnit('Pack of 1'), true);
});
