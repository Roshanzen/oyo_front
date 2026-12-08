import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('ThemeContext supports toggling between light and dark mode with localStorage persistence', () => {
  const ctxSource = fs.readFileSync(
    resolveFrontPath('src/context/ThemeContext.tsx'),
    'utf-8'
  );

  assert.ok(ctxSource.includes('DEFAULT_THEME_CONTEXT'));
  assert.ok(ctxSource.includes("safeStorage.get(APP_CONFIG.STORAGE_KEYS.THEME)"));
  assert.ok(ctxSource.includes("document.documentElement.classList.toggle('dark', theme === 'dark')"));
  assert.ok(ctxSource.includes("prev === 'dark' ? 'light' : 'dark'"));
  assert.ok(ctxSource.includes("newTheme === 'dark' ? 'dark' : 'light'"));
});

test('Customer Header, Mobile Bar, and ProfileTab wire Dark/Light mode and mobile inline location cleanly', () => {
  const headerSource = fs.readFileSync(
    resolveFrontPath('src/components/layout/Header.tsx'),
    'utf-8'
  );
  const dropdownSource = fs.readFileSync(
    resolveFrontPath('src/components/layout/header/UserMenuDropdown.tsx'),
    'utf-8'
  );
  const accountPageSource = fs.readFileSync(
    resolveFrontPath('src/pages/profile/AccountPage.tsx'),
    'utf-8'
  );
  const profileTabSource = fs.readFileSync(
    resolveFrontPath('src/components/account/ProfileTab.tsx'),
    'utf-8'
  );

  // Row 1 brand logo row + Row 2 inline location (flex-1 min-w-0) + Row 3 full-width search bar; desktop keeps theme toggle
  assert.ok(headerSource.includes('order-1 w-full md:w-auto flex items-center justify-between'));
  assert.ok(headerSource.includes('order-2 md:order-5 w-full md:w-auto'));
  assert.ok(headerSource.includes('data-testid="customer-theme-toggle"'));
  assert.ok(headerSource.includes('hidden md:inline-flex'));
  assert.ok(headerSource.includes('data-testid="mobile-header-location"'));
  assert.ok(headerSource.includes('md:hidden flex-1 min-w-0 flex items-center'));
  assert.ok(headerSource.includes('hidden md:flex order-3 md:order-2'));
  assert.ok(headerSource.includes('onClick={toggleTheme}'));
  assert.ok(dropdownSource.includes('onClick={onToggleTheme}'));
  assert.ok(dropdownSource.includes('dark:bg-[#0F172A]'));

  // Account/Profile renders Appearance / Dark Mode switch
  assert.ok(accountPageSource.includes('theme={acc.theme}'));
  assert.ok(accountPageSource.includes('onToggleTheme={acc.toggleTheme}'));
  assert.ok(profileTabSource.includes('data-testid="profile-dark-mode-toggle"'));
  assert.ok(profileTabSource.includes('Appearance'));
});

test('Customer storefront shell, cards, categories, header, footer, and CSS implement dark surfaces', () => {
  const appSource = fs.readFileSync(resolveFrontPath('src/App.tsx'), 'utf-8');
  const layout = fs.readFileSync(resolveFrontPath('src/components/layout/CustomerLayout.tsx'), 'utf-8');
  const productCard = fs.readFileSync(resolveFrontPath('src/components/common/ProductCard.tsx'), 'utf-8');
  const productSection = fs.readFileSync(resolveFrontPath('src/components/common/ProductSection.tsx'), 'utf-8');
  const categorySection = fs.readFileSync(resolveFrontPath('src/components/home/ShopByCategorySection.tsx'), 'utf-8');
  const footer = fs.readFileSync(resolveFrontPath('src/components/layout/Footer.tsx'), 'utf-8');
  const themesCss = fs.readFileSync(resolveFrontPath('src/styles/themes.css'), 'utf-8');
  const indexHtml = fs.readFileSync(resolveFrontPath('index.html'), 'utf-8');

  assert.ok(appSource.includes('customer-shell') && appSource.includes('dark:bg-[#0B1120]'));
  assert.ok(appSource.includes('dark:bg-[#0F172A]/95') && appSource.includes('dark:border-slate-800'));
  assert.ok(layout.includes('customer-shell') && layout.includes('dark:bg-[#0B1120]'));
  assert.ok(productCard.includes('dark:bg-[#111827]') && productCard.includes('dark:border-slate-800'));
  assert.ok(productCard.includes('dark:border-emerald-500/50') && productCard.includes('dark:hover:bg-emerald-600'));
  assert.ok(productCard.includes('text-slate-400 dark:text-slate-400'));
  assert.ok(productSection.includes('dark:text-slate-100'));
  assert.ok(categorySection.includes('dark:bg-slate-800/90') && categorySection.includes('dark:text-slate-100'));
  assert.ok(footer.includes('dark:bg-[#0F172A]') && footer.includes('dark:border-slate-800'));
  assert.ok(themesCss.includes('html.dark body') && themesCss.includes('html.dark .customer-shell'));
  assert.ok(indexHtml.includes('dark:bg-[#0B1120]'));
});

test('ProductDetailPage, CheckoutPage, LocationModal, OrderTracking, and Account tabs support dark-slate surfaces', () => {
  const pdp = fs.readFileSync(resolveFrontPath('src/pages/products/ProductDetailPage.tsx'), 'utf-8');
  const checkout = fs.readFileSync(resolveFrontPath('src/pages/checkout/CheckoutPage.tsx'), 'utf-8');
  const locationModal = fs.readFileSync(resolveFrontPath('src/components/modals/LocationModal.tsx'), 'utf-8');
  const trackingMap = fs.readFileSync(resolveFrontPath('src/components/orders/OrderTrackingMapCard.tsx'), 'utf-8');
  const trackingSidebar = fs.readFileSync(resolveFrontPath('src/components/orders/OrderReceiptSidebar.tsx'), 'utf-8');
  const profileTab = fs.readFileSync(resolveFrontPath('src/components/account/ProfileTab.tsx'), 'utf-8');
  const messagesTab = fs.readFileSync(resolveFrontPath('src/components/account/CustomerMessagesTab.tsx'), 'utf-8');

  assert.ok(pdp.includes('bg-slate-50 dark:bg-slate-800/70') && pdp.includes('bg-white dark:bg-[#111827]'));
  assert.ok(pdp.includes('dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700'));
  assert.ok(checkout.includes('bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500'));
  assert.ok(locationModal.includes('bg-slate-100 dark:bg-slate-800/90'));
  assert.ok(locationModal.includes('bg-slate-50 dark:bg-slate-900/95'));
  assert.ok(locationModal.includes('dark:bg-emerald-950/60'));
  assert.ok(trackingMap.includes('dark:bg-slate-800/90') && trackingMap.includes('dark:bg-slate-900/95'));
  assert.ok(trackingSidebar.includes('bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-500/40'));
  assert.ok(profileTab.includes('bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700'));
  assert.ok(messagesTab.includes('bg-slate-50 dark:bg-[#0F172A]'));

  const cartDrawer = fs.readFileSync(resolveFrontPath('src/components/modals/CartDrawer.tsx'), 'utf-8');
  assert.ok(cartDrawer.includes('bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-500/40'));
  assert.ok(cartDrawer.includes('text-emerald-800 dark:text-emerald-200 font-semibold'));
  assert.ok(cartDrawer.includes('text-emerald-700 dark:text-emerald-300 font-bold'));
  assert.ok(cartDrawer.includes('bg-emerald-200/70 dark:bg-emerald-900/80'));
  assert.ok(cartDrawer.includes('bg-emerald-600 dark:bg-emerald-400'));
});

test('Global customer UI sweep guards all dark text, emerald text, light backgrounds, and form inputs for Dark Mode', () => {
  const srcRoot = resolveFrontPath('src');
  const excludedDirs = new Set(['__tests__', 'admin', 'seller', 'rider', 'fleet']);
  const excludedFileRe = /(Admin|Seller|Rider|Fleet|ManageCategoriesModal|VendorPrivacyPolicy|BecomeSeller|Partner)/;

  const customerFiles: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, entry);
      if (fs.statSync(fullPath).isDirectory()) {
        if (!excludedDirs.has(entry)) walk(fullPath);
      } else if (fullPath.endsWith('.tsx') && !excludedFileRe.test(fullPath)) {
        customerFiles.push(fullPath);
      }
    }
  }
  walk(srcRoot);

  assert.ok(customerFiles.length > 40, 'Expected customer TSX file list');

  const violations: string[] = [];
  for (const fp of customerFiles) {
    const rel = path.relative(srcRoot, fp);
    const src = fs.readFileSync(fp, 'utf-8');

    const openRe = /<(input|select|textarea)\b/g;
    let tm: RegExpExecArray | null;
    while ((tm = openRe.exec(src))) {
      let j = openRe.lastIndex;
      let braceDepth = 0;
      while (j < src.length) {
        const ch = src[j];
        if (ch === '"' || ch === "'" || ch === '`') {
          const q = ch;
          j++;
          while (j < src.length && src[j] !== q) {
            if (src[j] === '\\') j++;
            j++;
          }
        } else if (ch === '{') {
          braceDepth++;
        } else if (ch === '}') {
          if (braceDepth > 0) braceDepth--;
        } else if (ch === '>' && braceDepth === 0) {
          break;
        }
        j++;
      }
      const attrs = src.slice(openRe.lastIndex, j);
      if (/type\s*=\s*['"](?:checkbox|radio|hidden|file)['"]/i.test(attrs)) continue;
      if (!/className/.test(attrs)) continue;
      if (!/dark:bg-/.test(attrs) || !/dark:text-/.test(attrs) || !/dark:border-/.test(attrs)) {
        violations.push(`Input missing dark classes in ${rel}`);
      }
    }

    const lines = src.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/bg-\[\#FACC15\]/.test(line)) return;
      if (/(?:^|[\s'"`])(?:text-gray-(?:900|800|700|600|500)|text-slate-(?:900|800|700|600|500)|text-black)(?=[\s'"`]|$)/.test(line) && !/dark:text-/.test(line)) {
        violations.push(`Unguarded dark text at ${rel}:${idx + 1}`);
      }
      if (/(?:^|[\s'"`])(?:text-emerald-(?:700|800|900)|text-green-(?:700|800|900))(?=[\s'"`]|$)/.test(line) && !/dark:text-/.test(line)) {
        violations.push(`Unguarded emerald text at ${rel}:${idx + 1}`);
      }
      if (/(?:^|[\s'"`])(?:bg-white|bg-slate-50|bg-gray-50|bg-slate-100|bg-gray-100|bg-emerald-50|bg-emerald-100|bg-\[\#EEF1F4\]|bg-\[\#FAF9F6\]|bg-\[\#F4F6F8\])(?=[\s'"`]|$)/.test(line) && !/dark:bg-/.test(line)) {
        violations.push(`Unguarded light bg at ${rel}:${idx + 1}`);
      }
      if (/(?:^|[\s'"`])focus:bg-white(?=[\s'"`]|$)/.test(line) && !/dark:focus:bg-/.test(line)) {
        violations.push(`Unguarded focus:bg-white at ${rel}:${idx + 1}`);
      }
    });
  }

  assert.deepEqual(violations, []);

  const themesCss = fs.readFileSync(resolveFrontPath('src/styles/themes.css'), 'utf-8');
  assert.ok(themesCss.includes('.text-black:not([class*="dark:text-"])'));
  assert.ok(themesCss.includes('.text-gray-900:not([class*="dark:text-"])'));
  assert.ok(themesCss.includes('.text-emerald-800:not([class*="dark:text-"])'));
  assert.ok(themesCss.includes('html.dark .customer-shell input::placeholder'));
});
