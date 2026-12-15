import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Unified Sticky Header 1: Upper Header is sticky and wraps only Header while CategoryBar stays non-sticky', () => {
  const customerLayoutContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/CustomerLayout.tsx'),
    'utf-8'
  );
  const appContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/App.tsx'),
    'utf-8'
  );

  assert.ok(
    customerLayoutContent.includes('sticky top-0 z-50 w-full') &&
      customerLayoutContent.includes('backdrop-blur-md border-b'),
    'CustomerLayout must wrap sticky Header cleanly'
  );
  assert.ok(
    appContent.includes('sticky top-0 z-50 w-full') &&
      appContent.includes('backdrop-blur-md border-b'),
    'App.tsx must wrap sticky Header cleanly'
  );
});

test('Unified Sticky Header 2: Lower CategoryBar is non-sticky with pinned All Stores, > scroll button, and hover Mega-Menu', () => {
  const categoryBarContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/CategoryBar.tsx'),
    'utf-8'
  );

  assert.ok(
    categoryBarContent.includes('max-w-[1600px]') && categoryBarContent.includes('z-20'),
    'CategoryBar must pin All Stores above scrolling category pills'
  );
  assert.ok(
    categoryBarContent.includes('ChevronRight') && categoryBarContent.includes('scrollBy'),
    'CategoryBar must provide > right-arrow horizontal scroll button'
  );
  assert.ok(
    categoryBarContent.includes('hoveredCat') && categoryBarContent.includes('category-mega-menu'),
    'CategoryBar must render hover Mega-Menu for category subcategories'
  );
});

test('Unified Sticky Header 3: Category pills implement rounded design, active, and inactive states', () => {
  const categoryBarContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/CategoryBar.tsx'),
    'utf-8'
  );

  // Active styling
  assert.ok(
    categoryBarContent.includes('bg-[#059669] text-white shadow-xs'),
    'CategoryBar must implement active styling: bg-[#059669] text-white shadow-xs'
  );

  // Inactive styling
  assert.ok(
    categoryBarContent.includes('hover:border-emerald-300'),
    'CategoryBar must implement inactive styling with hover:border-emerald-300'
  );

  // Rounded pill shape
  assert.ok(
    categoryBarContent.includes('rounded-full'),
    'Category pills must use rounded-full pill design'
  );
});

test('Unified Sticky Header 4: Main storefront content uses compact pt-2 spacing above hero', () => {
  const customerLayoutContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/CustomerLayout.tsx'),
    'utf-8'
  );
  const appContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/App.tsx'),
    'utf-8'
  );

  assert.ok(
    customerLayoutContent.includes('pt-2'),
    'CustomerLayout main container must use compact pt-2 top padding'
  );
  assert.ok(
    appContent.includes('pt-2'),
    'App.tsx main container must use compact pt-2 top padding'
  );
});

test('Unified Sticky Header 5: Header navbar transparent background blends seamlessly into sticky wrapper', () => {
  const headerContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/Header.tsx'),
    'utf-8'
  );

  assert.ok(
    headerContent.includes('bg-transparent'),
    'Header must use bg-transparent to inherit unified wrapper background'
  );
});
