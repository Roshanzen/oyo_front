import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  isEdibleCategoryDescriptor,
  isEdibleCategorySlugInTree,
} from '../edibleCategory';

test('edible categories are allowed for organic badge and non-edible categories are rejected', () => {
  const edibleSlugs = [
    'groceries',
    'fruits',
    'vegetables',
    'fruits-vegetables',
    'dairy',
    'bakery',
    'food',
    'fresh-produce',
    'spices',
    'grains',
  ];
  for (const slug of edibleSlugs) {
    assert.equal(
      isEdibleCategoryDescriptor({ slug, name: slug }),
      true,
      `Expected ${slug} to be treated as edible`
    );
  }

  const nonEdibleSlugs = [
    'fashion',
    'clothing',
    'consumer-electronics',
    'chargers-cables',
    'books',
    'bike-parts',
    'liquor',
    'handicrafts-art',
    'pashmina-shawls',
    'weighing-scale',
  ];
  for (const slug of nonEdibleSlugs) {
    assert.equal(
      isEdibleCategoryDescriptor({ slug, name: slug }),
      false,
      `Expected ${slug} NOT to be treated as edible`
    );
  }
});

test('isEdibleCategorySlugInTree inherits parent category edibility for subcategories', () => {
  const tree = [
    {
      id: 'cat-food',
      name: 'Food',
      slug: 'food',
      subcategories: [
        { id: 'sub-honey', name: 'Local Honey', slug: 'local-honey' },
      ],
    },
    {
      id: 'cat-elec',
      name: 'Consumer Electronics',
      slug: 'consumer-electronics',
      subcategories: [
        { id: 'sub-cables', name: 'Chargers & Power', slug: 'chargers-cables' },
      ],
    },
  ] as any;

  assert.equal(isEdibleCategorySlugInTree('local-honey', tree), true);
  assert.equal(isEdibleCategorySlugInTree('chargers-cables', tree), false);
});

test('ProductCard, ProductDetailPage, and SellerAddProductTab restrict Organic UI to edible categories', () => {
  const cardSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/ProductCard.tsx'),
    'utf-8'
  );
  assert.match(cardSource, /product\.is_organic === true/);
  assert.match(cardSource, /isEdibleCategoryDescriptor/);

  const pdpSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/products/ProductDetailPage.tsx'),
    'utf-8'
  );
  assert.match(pdpSource, /product\.is_organic === true/);
  assert.match(pdpSource, /isEdibleCategoryDescriptor/);

  const sellerTabSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/seller/SellerAddProductTab.tsx'),
    'utf-8'
  );
  assert.match(sellerTabSource, /isEdibleCategory &&/);
  assert.match(sellerTabSource, /setIsOrganic\(false\)/);

  const sellerHookSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useSellerPortal.ts'),
    'utf-8'
  );
  assert.match(sellerHookSource, /useState\(false\)/);
  assert.match(sellerHookSource, /isEdibleCategorySlugInTree/);
});
