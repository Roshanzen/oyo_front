import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('OyoPasal New Branding 1: BrandLogo component defines clean red location pin with solid white center circle', () => {
  const brandLogoContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/BrandLogo.tsx'),
    'utf-8'
  );

  // Red Location Pin definition & colors
  assert.ok(brandLogoContent.includes('OyoLocationPin'), 'Must export OyoLocationPin component');
  assert.ok(brandLogoContent.includes('#F20000'), 'Must use primary brand red #F20000');

  // Solid White Inner Circle
  assert.ok(brandLogoContent.includes('#FFFFFF'), 'Must render white center circle inside pin');
  assert.ok(brandLogoContent.includes('circle'), 'Must render circular hole element');
});

test('OyoPasal New Branding 2: BrandLogo component renders bold red OYO and green PASAL horizontal wordmark', () => {
  const brandLogoContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/BrandLogo.tsx'),
    'utf-8'
  );

  // OYO in red, PASAL in green
  assert.ok(brandLogoContent.includes('text-[#F20000]'), 'OYO text must be styled with brand red #F20000');
  assert.ok(brandLogoContent.includes('text-[#2C7404]'), 'PASAL text must be styled with brand green #2C7404');
  assert.ok(brandLogoContent.includes('OYO'), 'Must contain OYO wordmark');
  assert.ok(brandLogoContent.includes('PASAL'), 'Must contain PASAL wordmark');
});

test('OyoPasal New Branding 3: Underneath tagline displays uppercase DELIVERED IN MINUTES spanning OYO PASAL', () => {
  const brandLogoContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/BrandLogo.tsx'),
    'utf-8'
  );

  assert.ok(
    brandLogoContent.includes('DELIVERED') &&
      brandLogoContent.includes('IN') &&
      brandLogoContent.includes('MINUTES'),
    'Must display uppercase tagline: DELIVERED IN MINUTES'
  );
  assert.ok(
    brandLogoContent.includes('w-full flex items-center justify-between'),
    'Tagline must span the full OYO PASAL wordmark width'
  );
});

test('OyoPasal New Branding 4: Website Header integrates BrandLogo with compact header variant', () => {
  const headerContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/Header.tsx'),
    'utf-8'
  );

  assert.ok(headerContent.includes('BrandLogo'), 'Header must import and render BrandLogo');
  assert.ok(headerContent.includes('variant="header"'), 'Header must render variant="header"');
  assert.ok(headerContent.includes('height={48}'), 'Header must render compact height 48');
  assert.ok(headerContent.includes('DELIVERING TO'), 'Must preserve delivery location selector');
  assert.ok(headerContent.includes('HeaderSearchBar'), 'Must preserve central search bar');
  assert.ok(headerContent.includes('BECOME A'), 'Must preserve seller portal pill');
});

test('OyoPasal New Branding 5: Customer Footer renders updated BrandLogo with inverted theme', () => {
  const footerContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/Footer.tsx'),
    'utf-8'
  );

  assert.ok(footerContent.includes('BrandLogo'), 'Footer must import and render BrandLogo');
  assert.ok(footerContent.includes('inverted'), 'Footer BrandLogo must support inverted styling for dark background');
});

test('OyoPasal New Branding 6: Favicon and index.html match new branding', () => {
  const faviconContent = fs.readFileSync(
    path.resolve(process.cwd(), 'public/favicon.svg'),
    'utf-8'
  );
  const indexHtmlContent = fs.readFileSync(
    path.resolve(process.cwd(), 'index.html'),
    'utf-8'
  );

  assert.ok(faviconContent.includes('#F20000'), 'Favicon must use brand red #F20000');
  assert.ok(faviconContent.includes('circle'), 'Favicon must include inner white circle');
  assert.ok(indexHtmlContent.includes('Delivered in Minutes'), 'index.html title must reflect Delivered in Minutes');
});
