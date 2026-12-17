import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext';
import { useLanguageContext } from '../../context/LanguageContext';
import { useCartContext } from '../../context/CartContext';
import { createHmrContext } from '../../context/createHmrContext';
import Header from '../../components/layout/Header';
import SellerLoginModal from '../../components/modals/SellerLoginModal';
import VendorPrivacyPolicyPage from '../../pages/legal/VendorPrivacyPolicyPage';
import { extractResultsArray } from '../safeArray';

function ensureDomGlobals() {
  if (typeof (globalThis as any).window === 'undefined') {
    (globalThis as any).window = {
      location: {
        pathname: '/',
        search: '',
        hash: '',
        href: 'http://localhost:3000/',
        origin: 'http://localhost:3000',
        protocol: 'http:',
        host: 'localhost:3000',
      },
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
      scrollY: 0,
      scrollTo: () => {},
      innerWidth: 1280,
      localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    };
  }
  if (typeof (globalThis as any).document === 'undefined') {
    (globalThis as any).document = {
      documentElement: {
        classList: { toggle: () => {}, add: () => {}, remove: () => {} },
        style: {},
        lang: 'en',
      },
      title: '',
      hidden: false,
      cookie: '',
      addEventListener: () => {},
      removeEventListener: () => {},
      querySelectorAll: () => [],
    };
  }
}

test('Provider 1: AppProvider supplies Language, Cart, and useApp contexts to Header and SellerLoginModal', () => {
  ensureDomGlobals();

  function ProbeConsumer() {
    const lang = useLanguageContext();
    const cart = useCartContext();
    assert.strictEqual(typeof lang.t, 'function');
    assert.strictEqual(typeof cart.refreshCart, 'function');
    return React.createElement('div', { 'data-probe': 'ok' }, 'ok');
  }

  const html = renderToString(
    React.createElement(
      AppProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(Header),
        React.createElement(SellerLoginModal),
        React.createElement(ProbeConsumer)
      )
    )
  );

  assert.ok(html.includes('data-probe="ok"'), 'ProbeConsumer must render inside AppProvider');
  assert.ok(html.includes('DELIVERING TO'), 'Header must render inside AppProvider');
});

test('Provider 2: useLanguageContext and useCartContext still enforce Provider boundary when unmounted', () => {
  ensureDomGlobals();

  function OrphanLang() {
    useLanguageContext();
    return React.createElement('span', null, 'never');
  }
  function OrphanCart() {
    useCartContext();
    return React.createElement('span', null, 'never');
  }

  assert.throws(
    () => renderToString(React.createElement(OrphanLang)),
    /useLanguageContext must be used within a LanguageProvider/
  );
  assert.throws(
    () => renderToString(React.createElement(OrphanCart)),
    /useCartContext must be used within a CartProvider/
  );
});

test('Provider 3: createHmrContext reuses context identity when hot registry is active', () => {
  const ctxA = createHmrContext<{ x: number }>('TestHmrCtx', undefined, { persistAcrossReloads: true });
  const ctxB = createHmrContext<{ x: number }>('TestHmrCtx', undefined, { persistAcrossReloads: true });
  assert.strictEqual(ctxA, ctxB);
});

test('Error Handling 4: VendorPrivacyPolicyPage renders cleanly with Eye icon imported', () => {
  ensureDomGlobals();
  const html = renderToString(
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/vendor/privacy-policy'] },
      React.createElement(VendorPrivacyPolicyPage)
    )
  );
  assert.ok(html.includes('Vendor Privacy Policy'));
});

test('Error Handling 5: extractResultsArray handles DRF paginated /brands/ payloads and nullish inputs safely', () => {
  assert.deepStrictEqual(
    extractResultsArray({ count: 2, next: null, previous: null, results: [{ id: '1', name: 'Amul' }] }),
    [{ id: '1', name: 'Amul' }]
  );
  assert.deepStrictEqual(extractResultsArray(null), []);
  assert.deepStrictEqual(extractResultsArray(undefined), []);
});

test('Build & Dedup 6: vite.config.ts deduplicates React and isolates context without splitting into recharts chunk', () => {
  const srcRoot = path.resolve(import.meta.dirname, '../..');
  const viteCfg = fs.readFileSync(path.join(srcRoot, '..', 'vite.config.ts'), 'utf8');
  assert.match(viteCfg, /dedupe:\s*\[\s*'react',\s*'react-dom',\s*'react-router-dom'\s*\]/);
  assert.match(viteCfg, /return 'app-context'/);

  const categoryBar = fs.readFileSync(path.join(srcRoot, 'components', 'common', 'CategoryBar.tsx'), 'utf8');
  assert.match(categoryBar, /fetchCategories\(false\)/, 'CategoryBar initial fetch should share HTTP cache');

  const shopByCat = fs.readFileSync(path.join(srcRoot, 'components', 'home', 'ShopByCategorySection.tsx'), 'utf8');
  assert.match(shopByCat, /if\s*\(initialCategories === undefined\)/, 'ShopByCategorySection must not duplicate parent fetch while initialCategories is loading');
});
