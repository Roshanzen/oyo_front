import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Unified Sticky Header 1: Single sticky top-0 z-50 shell wraps both Header and CategoryBar', () => {
  const customerLayoutContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/CustomerLayout.tsx'),
    'utf-8'
  );
  const appContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/App.tsx'),
    'utf-8'
  );

  for (const [label, src] of [
    ['CustomerLayout.tsx', customerLayoutContent],
    ['App.tsx', appContent],
  ]) {
    const stickyStart = src.indexOf('sticky top-0 z-50 w-full');
    assert.ok(stickyStart >= 0, `${label} must use sticky top-0 z-50 wrapper`);
    const headerPos = src.indexOf('<Header />', stickyStart);
    const catBarPos = src.indexOf('<CategoryBar />', stickyStart);
    const mainPos = src.indexOf('<main', stickyStart);
    assert.ok(
      headerPos > stickyStart && catBarPos > headerPos && catBarPos < mainPos,
      `${label} must place both <Header /> and <CategoryBar /> inside the sticky shell before <main>`
    );
  }
});

test('Unified Sticky Header 2: CategoryBar provides pinned All Stores, > scroll button, 120ms hover intent, cache, and Escape close', () => {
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
    categoryBarContent.includes('HOVER_INTENT_DELAY_MS = 120'),
    'CategoryBar must use 120ms hover-intent delay for diagonal pointer movement'
  );
  assert.ok(
    categoryBarContent.includes('menuCacheRef') && categoryBarContent.includes('page_size: 4'),
    'CategoryBar must fetch page_size=4 products per category and cache previews in memory'
  );
  assert.ok(
    categoryBarContent.includes("e.key === 'Escape'"),
    'CategoryBar must close mega-menu on Escape key press'
  );
});

test('Unified Sticky Header 3: 12-column Rich Dark Mega-Menu renders subcategories, FEATURED OUTLET & PRODUCTS, promo banner, and TOP STORES', () => {
  const categoryBarContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/CategoryBar.tsx'),
    'utf-8'
  );

  assert.ok(
    categoryBarContent.includes('bg-slate-900/98 backdrop-blur-md border-b border-slate-800 shadow-2xl'),
    'Mega-Menu must use dark slate backdrop-blurred panel styling'
  );
  assert.ok(
    categoryBarContent.includes('max-w-7xl mx-auto p-6 grid grid-cols-12 gap-6'),
    'Mega-Menu must use centered 12-column grid layout'
  );
  assert.ok(
    categoryBarContent.includes('col-span-12 lg:col-span-8') &&
      categoryBarContent.includes('col-span-12 lg:col-span-4'),
    'Mega-Menu must split into 8-col left showcase and 4-col right sidebar'
  );
  assert.ok(
    categoryBarContent.includes('FEATURED OUTLET &amp; PRODUCTS') &&
      categoryBarContent.includes('Explore All') &&
      categoryBarContent.includes('h-44 rounded-xl overflow-hidden') &&
      categoryBarContent.includes('TOP STORES'),
    'Mega-Menu must render Featured Outlet & Products, Category Promo Banner, and Top Stores'
  );
});

test('Unified Sticky Header 4: Category pills highlight active and hovered states with emerald accent and chevron rotation', () => {
  const categoryBarContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/CategoryBar.tsx'),
    'utf-8'
  );

  assert.ok(
    categoryBarContent.includes('bg-[#059669] text-white'),
    'CategoryBar must highlight active route category pill'
  );
  assert.ok(
    categoryBarContent.includes('bg-emerald-500/15') && categoryBarContent.includes('border-emerald-500/40'),
    'CategoryBar must highlight hovered category tab with emerald pill styling'
  );
  assert.ok(
    categoryBarContent.includes('rotate-180'),
    'CategoryBar must rotate chevron icon on hovered/expanded tab'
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
