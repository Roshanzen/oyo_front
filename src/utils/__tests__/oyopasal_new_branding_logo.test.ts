import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('OyoPasal New Branding 1: BrandLogo component defines 3D red location pin with concentric white ring', () => {
  const brandLogoContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/BrandLogo.tsx'),
    'utf-8'
  );

  // 3D Red Location Pin definition & colors
  assert.ok(brandLogoContent.includes('OyoLocationPin'), 'Must export OyoLocationPin component');
  assert.ok(brandLogoContent.includes('#EA2825'), 'Must use primary brand red #EA2825');
  assert.ok(brandLogoContent.includes('#FF4A4A') || brandLogoContent.includes('#FF5252'), 'Must include 3D pin highlight');
  assert.ok(brandLogoContent.includes('#C41512') || brandLogoContent.includes('#9C0A08'), 'Must include 3D pin shadow');

  // Concentric White Ring
  assert.ok(brandLogoContent.includes('#FFFFFF'), 'Must render white concentric ring inside pin');
  assert.ok(brandLogoContent.includes('circle'), 'Must render circular ring element');
});

test('OyoPasal New Branding 2: BrandLogo component renders bold red OYO and green PASAL horizontal wordmark', () => {
  const brandLogoContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/BrandLogo.tsx'),
    'utf-8'
  );

  // OYO in red, PASAL in green
  assert.ok(brandLogoContent.includes('text-[#EA2825]'), 'OYO text must be styled with brand red #EA2825');
  assert.ok(brandLogoContent.includes('text-[#009640]'), 'PASAL text must be styled with brand green #009640');
  assert.ok(brandLogoContent.includes('OYO'), 'Must contain OYO wordmark');
  assert.ok(brandLogoContent.includes('PASAL'), 'Must contain PASAL wordmark');
});

test('OyoPasal New Branding 3: Underneath tagline displays Delivered in Minutes', () => {
  const brandLogoContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/BrandLogo.tsx'),
    'utf-8'
  );

  assert.ok(
    brandLogoContent.includes('Delivered in Minutes'),
    'Must display exact tagline: Delivered in Minutes'
  );
  assert.ok(
    brandLogoContent.includes('tracking-[0.14em]') && brandLogoContent.includes('[text-align-last:justify]'),
    'Tagline must span the full OYO PASAL wordmark line'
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

  assert.ok(faviconContent.includes('#EA2825'), 'Favicon must use brand red #EA2825');
  assert.ok(faviconContent.includes('circle'), 'Favicon must include concentric white ring');
  assert.ok(indexHtmlContent.includes('Delivered in Minutes'), 'index.html title must reflect Delivered in Minutes');
});
