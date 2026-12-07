import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const adminPagePath = path.resolve(process.cwd(), 'src/pages/admin/AdminPortalPage.tsx');
const sidebarNavPath = path.resolve(process.cwd(), 'src/components/admin/AdminSidebarNav.tsx');
const adminHookPath = path.resolve(process.cwd(), 'src/hooks/useAdminPortal.ts');
const overviewTabPath = path.resolve(process.cwd(), 'src/components/admin/AdminOverviewTab.tsx');

test('Admin Console Refactor 1: Uses unified Ezeyhostel Light Mode two-column layout and removes horizontal tab strip', () => {
  const adminPage = fs.readFileSync(adminPagePath, 'utf-8');

  assert.ok(
    adminPage.includes('flex min-h-[calc(100vh-4rem)] w-full'),
    'Outer container must use two-column flex min-h-[calc(100vh-4rem)] w-full'
  );
  assert.ok(
    adminPage.includes('font-sans antialiased tracking-tight') &&
      adminPage.includes('bg-[#F8FAFC] text-slate-900'),
    'Admin Console must apply Inter/Plus Jakarta Sans typography and unified Ezeyhostel Light Mode canvas'
  );
  assert.ok(
    adminPage.includes('w-64 shrink-0 sticky top-0 h-screen border-r border-slate-200/80 bg-white flex-col'),
    'Desktop sidebar must use sticky top-0 h-screen with light theme border'
  );
  assert.ok(
    adminPage.includes('flex-1 min-w-0') && adminPage.includes('overflow-x-hidden') && adminPage.includes('space-y-5'),
    'Main workspace must use flex-1 min-w-0, space-y-5, and overflow-x-hidden'
  );
  assert.equal(
    adminPage.includes('overflow-x-auto pb-2 border-b border-slate-800'),
    false,
    'Obsolete horizontal overflow-x-auto tab strip must be completely removed'
  );
});

test('Admin Console Refactor 2: Emerald sidebar navigation with pinned Sign Out footer and cleaned top header', () => {
  const adminPage = fs.readFileSync(adminPagePath, 'utf-8');
  const sidebarNav = fs.readFileSync(sidebarNavPath, 'utf-8');

  assert.ok(sidebarNav.includes('Admin Console'), 'Sidebar header must display Admin Console');
  assert.ok(sidebarNav.includes('Governance &amp; Operations'), 'Sidebar header must display Governance & Operations');
  assert.ok(
    sidebarNav.includes('p-4 border-b border-slate-100'),
    'Sidebar header must match unified light spacing and border'
  );
  assert.ok(
    sidebarNav.includes('flex-1 min-h-0 overflow-y-auto sidebar-scroll px-3 py-3.5 space-y-1'),
    'Sidebar navigation list must use compact vertical scrollable spacing with min-h-0'
  );
  assert.ok(
    sidebarNav.includes('rounded-xl px-3.5 py-2.5 text-[13px] flex items-center gap-3') &&
      sidebarNav.includes('bg-[#059669] text-white font-semibold shadow-sm shadow-emerald-600/20'),
    'Active nav item styling must use OyoPasal #059669 emerald green pill'
  );
  assert.ok(
    sidebarNav.includes('font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'),
    'Inactive nav item styling must use clean light hover states'
  );

  // All 15 sections preserved
  const expectedIds = [
    "'overview'",
    "'applications'",
    "'hero-banners'",
    "'sellers'",
    "'orders'",
    "'products'",
    "'cms'",
    "'ads'",
    "'payments'",
    "'refunds'",
    "'fleet'",
    "'settlements'",
    "'settings'",
    "'tickets'",
    "'audit'",
  ];
  for (const id of expectedIds) {
    assert.ok(adminPage.includes(`id: ${id}`), `Admin navigation must include section ${id}`);
  }

  // Pinned Sign Out footer inside sidebar, no header-only actions duplicated in sidebar
  assert.equal(sidebarNav.includes('Fleet &amp; Delivery Console'), false);
  assert.equal(sidebarNav.includes('Manage Categories'), false);
  assert.equal(sidebarNav.includes('Storefront'), false);
  assert.ok(sidebarNav.includes('Sign Out') && sidebarNav.includes('text-rose-600'), 'Sidebar footer must render Sign Out button');

  // Top header keeps Fleet & Delivery Console, Manage Categories, Refresh, and removes Storefront & Sign Out
  assert.ok(adminPage.includes('to="/admin/fleet"') && adminPage.includes('Manage Categories'));
  assert.ok(adminPage.includes('Live PostgreSQL Governance'));
  assert.equal(adminPage.includes('>Storefront<'), false, 'Storefront link must be removed from Admin top header');
  assert.equal(adminPage.includes('<span>Sign Out</span>'), false, 'Sign Out button must be moved out of Admin top header');
  assert.equal(
    adminPage.includes('text-lg sm:text-2xl font-extrabold text-white truncate'),
    false,
    'Console title must never truncate with ellipsis'
  );
});

test('Admin Console Refactor 3: Responsive mobile/tablet drawer supports toggle, backdrop, close, Escape key, and scroll lock', () => {
  const adminPage = fs.readFileSync(adminPagePath, 'utf-8');
  const sidebarNav = fs.readFileSync(sidebarNavPath, 'utf-8');

  assert.ok(adminPage.includes('Console Menu'), 'Mobile header must expose Console Menu button');
  assert.ok(adminPage.includes('lg:hidden'), 'Console Menu button and drawer must target viewports below lg');
  assert.ok(adminPage.includes('id="admin-mobile-drawer"'), 'Mobile slide-over drawer must have accessible id');
  assert.ok(adminPage.includes('bg-slate-900/50 backdrop-blur-xs'), 'Drawer must render dark translucent backdrop');
  assert.ok(sidebarNav.includes('Close console menu'), 'Drawer sidebar must render a close button');
  assert.ok(sidebarNav.includes('onCloseMobile?.()'), 'Selecting an item in the drawer must close the drawer');
  assert.ok(adminPage.includes("event.key === 'Escape'"), 'Drawer must close on Escape key press');
  assert.ok(
    adminPage.includes("document.body.style.overflow = 'hidden'"),
    'Drawer must prevent background body scrolling while open'
  );
});

test('Admin Console Refactor 4: URL query parameter persists active admin section across refresh', () => {
  const hookSrc = fs.readFileSync(adminHookPath, 'utf-8');

  assert.ok(hookSrc.includes('resolveAdminTab'), 'useAdminPortal must validate resolved admin tab ids');
  assert.ok(hookSrc.includes("params.get('tab')"), 'useAdminPortal must read initial tab from URL query string');
  assert.ok(hookSrc.includes('window.history.replaceState'), 'useAdminPortal must sync active tab into URL query string');
  assert.ok(hookSrc.includes('popstate'), 'useAdminPortal must listen to browser popstate navigation');
});

test('Admin Console Refactor 5: Admin sidebar uses invisible-by-default custom scrollbar with thin hover indicator', () => {
  const globalsCss = fs.readFileSync(
    path.resolve(process.cwd(), 'src/styles/globals.css'),
    'utf-8'
  );
  const sidebarNav = fs.readFileSync(sidebarNavPath, 'utf-8');

  assert.ok(
    sidebarNav.includes('sidebar-scroll') && sidebarNav.includes('overflow-y-auto'),
    'AdminSidebarNav <nav> must include overflow-y-auto and sidebar-scroll (which hides horizontal overflow and isolates scroll)'
  );
  assert.ok(globalsCss.includes('.sidebar-scroll {'), 'globals.css must define .sidebar-scroll utility');
  assert.ok(globalsCss.includes('overflow-x: hidden;'), '.sidebar-scroll must hide horizontal overflow');
  assert.ok(globalsCss.includes('overscroll-behavior: contain;'), '.sidebar-scroll must isolate scroll chaining');
  assert.ok(globalsCss.includes('scrollbar-width: none;'), 'Firefox scrollbar must be hidden at rest');
  assert.ok(globalsCss.includes('-ms-overflow-style: none;'), 'Legacy Edge/IE scrollbar must be hidden');
  assert.ok(globalsCss.includes('.sidebar-scroll::-webkit-scrollbar'), 'Webkit scrollbar rule must exist');
  assert.ok(
    globalsCss.includes('.sidebar-scroll::-webkit-scrollbar-button'),
    'Native scrollbar arrow buttons must be hidden'
  );
  assert.ok(
    globalsCss.includes('.sidebar-scroll:hover::-webkit-scrollbar') &&
      globalsCss.includes('width: 4px;') &&
      globalsCss.includes('rgba(148, 163, 184, 0.25)') &&
      globalsCss.includes('rgba(148, 163, 184, 0.45)'),
    'Hover state must reveal 4px slate-toned scrollbar thumb'
  );
});

test('Admin Console Refactor 6: Ezeyhostel KPI cards, Date Range Filter Bar, and AreaChart revenue trend', () => {
  const overviewSrc = fs.readFileSync(overviewTabPath, 'utf-8');

  assert.ok(overviewSrc.includes('Date Range Filter'), 'Overview must include Date Range Filter bar');
  assert.ok(overviewSrc.includes('tabular-nums') && overviewSrc.includes('font-mono'), 'Overview numeric values must use font-mono tabular-nums');
  assert.equal(overviewSrc.includes('uppercase'), false, 'Overview labels must eliminate all-caps micro-labels');
  assert.ok(overviewSrc.includes('AreaChart') && overviewSrc.includes('stroke="#059669"'), 'Revenue trend must render emerald #059669 AreaChart');
  assert.ok(overviewSrc.includes('PostgreSQL Live'), 'Revenue trend header must display PostgreSQL Live badge');
  for (const title of [
    'Total GMV',
    'Total / Pending Orders',
    'Active Stores / Pending KYC',
    'Platform Commission',
    'Products / Pending / Low Stock',
    'Total Users / Customers',
    'Processed Refunds / Open',
    'Fleet Riders (Avail / Busy / Total)',
  ]) {
    assert.ok(overviewSrc.includes(title), `Overview must render KPI card: ${title}`);
  }
});

test('Admin Console Refactor 7: All Admin Console tabs enforce unified Ezeyhostel Light Mode with zero dark card classes', () => {
  const adminFiles = [
    'src/pages/admin/AdminPortalPage.tsx',
    'src/components/admin/AdminSidebarNav.tsx',
    'src/components/admin/AdminOverviewTab.tsx',
    'src/components/admin/AdminSellersTab.tsx',
    'src/components/admin/AdminOrdersDispatchTab.tsx',
    'src/components/admin/AdminProductsTab.tsx',
    'src/components/admin/AdminCmsTab.tsx',
    'src/components/admin/AdminAdsTab.tsx',
    'src/components/admin/AdminFinanceTabs.tsx',
    'src/components/admin/AdminGovernanceTabs.tsx',
    'src/components/admin/AdminHeroBannersTab.tsx',
    'src/components/admin/AdminSellerApplicationsTab.tsx',
    'src/components/admin/AdminAuthView.tsx',
  ];

  const forbidden = /\b(?:dark:[^\s"'`]+|bg-slate-900(?!\/)|bg-slate-950(?!\/)|bg-\[#0F172A\]|bg-\[#0B0F19\]|bg-\[#161E31\]|bg-\[#1B2232\]|bg-emerald-950|bg-rose-950|bg-indigo-950|bg-amber-950|indigo-|violet-|purple-|#4F46E5|#6366F1)\b/;

  for (const relPath of adminFiles) {
    const src = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf-8');
    const match = src.match(forbidden);
    assert.equal(
      match,
      null,
      `Forbidden dark class "${match?.[0]}" found in unified Light Mode Admin file: ${relPath}`
    );
  }
});
