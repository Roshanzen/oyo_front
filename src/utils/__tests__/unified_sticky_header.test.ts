import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Unified Sticky Header 1: Shared parent container wraps Header and CategoryBar with sticky styles', () => {
  const customerLayoutContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/CustomerLayout.tsx'),
    'utf-8'
  );
  const appContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/App.tsx'),
    'utf-8'
  );

  const expectedWrapperClasses =
    'sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs';

  assert.ok(
    customerLayoutContent.includes(expectedWrapperClasses),
    'CustomerLayout must contain the unified sticky header wrapper with exact requested classes'
  );
  assert.ok(
    appContent.includes(expectedWrapperClasses),
    'App.tsx must contain the unified sticky header wrapper with exact requested classes'
  );
});

test('Unified Sticky Header 2: Category strip is static and attached with exact alignment and no carousel controls', () => {
  const categoryBarContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/CategoryBar.tsx'),
    'utf-8'
  );

  assert.ok(
    categoryBarContent.includes('justify-start') && categoryBarContent.includes('max-w-[1600px]'),
    'CategoryBar must align from the left with max-w-[1600px] to match header container and accommodate more categories'
  );

  // Assert removal of carousel controls
  assert.equal(
    categoryBarContent.includes('ChevronLeft'),
    false,
    'CategoryBar must not import or render ChevronLeft button'
  );
  assert.equal(
    categoryBarContent.includes('ChevronRight'),
    false,
    'CategoryBar must not import or render ChevronRight button'
  );
  assert.equal(
    categoryBarContent.includes("scroll('left')") || categoryBarContent.includes('scrollBy'),
    false,
    'CategoryBar must not include carousel scroll handler'
  );
  assert.equal(
    categoryBarContent.includes('absolute left-2') || categoryBarContent.includes('absolute right-2'),
    false,
    'CategoryBar must not contain floating or absolute positioned carousel chevrons'
  );
});

test('Unified Sticky Header 3: Category pills implement rounded design, active, and inactive states', () => {
  const categoryBarContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/CategoryBar.tsx'),
    'utf-8'
  );

  // Active styling
  assert.ok(
    categoryBarContent.includes('bg-[#0F172A] text-white dark:bg-[#059669]'),
    'CategoryBar must implement active styling: bg-[#0F172A] text-white dark:bg-[#059669]'
  );

  // Inactive styling
  assert.ok(
    categoryBarContent.includes(
      'bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-emerald-300'
    ),
    'CategoryBar must implement inactive styling with hover:border-emerald-300'
  );

  // Rounded pill shape
  assert.ok(
    categoryBarContent.includes('rounded-full'),
    'Category pills must use rounded-full pill design'
  );
});

test('Unified Sticky Header 4: Main storefront content includes pt-4 spacing to prevent overlap', () => {
  const customerLayoutContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/CustomerLayout.tsx'),
    'utf-8'
  );
  const appContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/App.tsx'),
    'utf-8'
  );

  assert.ok(
    customerLayoutContent.includes('pt-4'),
    'CustomerLayout main container must have pt-4 top padding'
  );
  assert.ok(
    appContent.includes('pt-4'),
    'App.tsx main container must have pt-4 top padding'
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
