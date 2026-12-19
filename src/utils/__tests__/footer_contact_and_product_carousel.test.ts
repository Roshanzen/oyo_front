import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

describe('OYOPASAL – Footer Contact Information & Product Carousel Enhancement Suite', () => {
  const rootDir = process.cwd();
  const homePagePath = path.join(rootDir, 'src', 'pages', 'home', 'HomePage.tsx');
  const footerPath = path.join(rootDir, 'src', 'components', 'layout', 'Footer.tsx');
  const productSectionPath = path.join(rootDir, 'src', 'components', 'common', 'ProductSection.tsx');
  const backendAdminViewsPath = path.join(rootDir, '..', 'backend', 'apps', 'common', 'admin_views.py');

  it('1. Verifies 3-Tier Footer Official Contact Details and Brand Bar in Footer.tsx', () => {
    assert.ok(fs.existsSync(footerPath), 'Footer.tsx must exist');
    const content = fs.readFileSync(footerPath, 'utf8');

    assert.ok(content.includes('About Oyo Pasal') && content.includes('Shop &amp; Categories'));
    assert.ok(content.includes('Customer Service') && content.includes('My Account') && content.includes('For Business'));
    assert.ok(content.includes('eSewa') && content.includes('Khalti') && content.includes('Fonepay'));
    assert.ok(content.includes('9843118830'), 'Footer must display official helpline number 9843118830');
    assert.ok(content.includes('support@oyopasal.com'), 'Footer must display official helpdesk email support@oyopasal.com');
    assert.ok(content.includes('Web Factory'), 'Footer must display Developed by Web Factory');
    assert.ok(content.includes('A Proud Nepali Business'), 'Footer must display A Proud Nepali Business');
    assert.ok(content.includes('Phone') && content.includes('Mail'), 'Must render Phone and Mail icons');
  });

  it('2. Verifies backend platform support defaults in PublicSettingsView / admin_views.py', () => {
    assert.ok(fs.existsSync(backendAdminViewsPath), 'backend/apps/common/admin_views.py must exist');
    const content = fs.readFileSync(backendAdminViewsPath, 'utf8');

    assert.ok(content.includes("'email': 'support@oyopasal.com'"));
    assert.ok(content.includes("'phone': '9843118830'"));
    assert.ok(content.includes("'tagline': 'Delivered in Minutes'"));
  });

  it('3. Verifies ProductSection.tsx horizontal carousel track and responsive controls', () => {
    assert.ok(fs.existsSync(productSectionPath), 'ProductSection.tsx must exist');
    const content = fs.readFileSync(productSectionPath, 'utf8');

    // Horizontal sliding classes
    assert.ok(
      content.includes('overflow-x-auto'),
      'Carousel container must enable horizontal overflow scrolling'
    );
    assert.ok(
      content.includes('no-scrollbar'),
      'Carousel container must hide default scrollbars with no-scrollbar utility'
    );
    assert.ok(
      content.includes('scroll-smooth'),
      'Carousel container must enable smooth scrolling'
    );
    assert.ok(
      content.includes('snap-x snap-mandatory'),
      'Carousel container must support CSS scroll snapping for neat card alignment'
    );

    // Card sizing and snapping
    assert.ok(
      content.includes('shrink-0 snap-start flex flex-col'),
      'Carousel items must be shrink-0 snap-start with consistent height'
    );

    // Desktop navigation arrows
    assert.ok(
      content.includes('ChevronLeft') && content.includes('ChevronRight'),
      'Must import and use ChevronLeft and ChevronRight navigation arrows'
    );
    assert.ok(
      content.includes('canScrollLeft') && content.includes('canScrollRight'),
      'Must track scrollability state to disable or hide navigation arrows at boundaries'
    );
    assert.ok(
      content.includes("handleScroll('left')") && content.includes("handleScroll('right')"),
      'Must provide left and right navigation handlers'
    );

    // Loading skeleton and card integration
    assert.ok(
      content.includes('<ProductCard product={product} />'),
      'Must render existing ProductCard with all interactive capabilities'
    );
  });

  it('4. Verifies Popular Nearby Vendors horizontal slidable gesture and controls on HomePage.tsx', () => {
    assert.ok(fs.existsSync(homePagePath), 'HomePage.tsx must exist');
    const content = fs.readFileSync(homePagePath, 'utf8');

    // Vendor carousel container
    assert.ok(
      content.includes('ref={vendorScrollRef}'),
      'Vendors row must be attached to vendorScrollRef for programmatic scrolling'
    );
    assert.ok(
      content.includes('group/vendor-carousel'),
      'Vendors section must use relative carousel wrapper'
    );

    // Gestures and snapping classes
    assert.ok(
      content.includes('overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory'),
      'Vendors row must have horizontal overflow, no scrollbar, smooth scroll, and snap-x snap-mandatory'
    );

    // Vendor card responsive width and snapping
    assert.ok(
      content.includes('w-[260px] sm:w-[280px] md:w-[300px] lg:w-[320px] shrink-0 snap-start'),
      'Vendor cards must have consistent horizontal width, shrink-0, and snap-start'
    );

    // Navigation arrows and state
    assert.ok(
      content.includes('canVendorScrollLeft') && content.includes('canVendorScrollRight'),
      'Must track scrollability state for vendor carousel'
    );
    assert.ok(
      content.includes("handleHorizontalScroll(vendorScrollRef, 'left')") &&
        content.includes("handleHorizontalScroll(vendorScrollRef, 'right')"),
      'Must provide left and right scroll handlers for vendor carousel'
    );

    // Preservation of actions
    assert.ok(
      content.includes("navigate(`/stores/${vendor.slug || vendor.id}`)"),
      'Vendor cards must navigate to store detail page on click'
    );
    assert.ok(
      content.includes('setVendorMapOpen(true)'),
      'Must preserve Explore Maps action button'
    );
  });

  it('5. Verifies authentic App Store badges, Payment Brand badges, and Social Brand SVG icons in Footer.tsx', () => {
    const content = fs.readFileSync(footerPath, 'utf8');

    // Store download badges
    assert.ok(content.includes('GET IT ON') && content.includes('Google Play'));
    assert.ok(content.includes('Download on the') && content.includes('App Store'));
    assert.ok(content.includes('bg-[#0B1220]') && content.includes('h-11'));
    assert.ok(content.includes('#4285F4') && content.includes('#34A853') && content.includes('#FBBC05') && content.includes('#EA4335'));

    // Payment brand badges with equal height h-9
    assert.ok(content.includes('h-9'));
    assert.ok(content.includes('#60BB46') && content.includes('eSewa'));
    assert.ok(content.includes('#5C2D91') && content.includes('Khalti'));
    assert.ok(content.includes('#E11D48') && content.includes('Fonepay'));
    assert.ok(content.includes('#D97706') && content.includes('Cash on Delivery'));
    assert.ok(content.includes('#334155') && content.includes('Bank Transfer'));

    // Social brand icons
    assert.ok(content.includes('#1877F2') && content.includes('Facebook'));
    assert.ok(content.includes('oyopasal-ig-grad') && content.includes('#E4405F') && content.includes('Instagram'));
    assert.ok(content.includes('#FF0000') && content.includes('YouTube'));
    assert.ok(content.includes('#25F4EE') && content.includes('#FE2C55') && content.includes('TikTok'));
    assert.ok(content.includes('#7360F2') && content.includes('Viber'));
  });
});
