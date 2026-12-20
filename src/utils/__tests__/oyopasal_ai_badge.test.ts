import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

  test('OyoPasal AI Badge 1: Robot artwork banner, full-body character, and avatar assets exist', () => {
    const publicBanner = path.resolve(process.cwd(), 'public/assets/images/oyopasal_ai_robot_banner.jpg');
    const srcBanner = path.resolve(process.cwd(), 'src/assets/images/oyopasal_ai_robot_banner.jpg');
    const publicAvatar = path.resolve(process.cwd(), 'public/assets/images/oyopasal_ai_robot_avatar.png');
    const srcAvatar = path.resolve(process.cwd(), 'src/assets/images/oyopasal_ai_robot_avatar.png');
    const publicCharacter = path.resolve(process.cwd(), 'public/assets/images/oyopasal_robot_character.png');
    const srcCharacter = path.resolve(process.cwd(), 'src/assets/images/oyopasal_robot_character.png');

    assert.ok(fs.existsSync(publicBanner), 'public robot banner must exist');
    assert.ok(fs.existsSync(srcBanner), 'src robot banner must exist');
    assert.ok(fs.existsSync(publicAvatar), 'public robot avatar must exist');
    assert.ok(fs.existsSync(srcAvatar), 'src robot avatar must exist');
    assert.ok(fs.existsSync(publicCharacter), 'public robot character must exist');
    assert.ok(fs.existsSync(srcCharacter), 'src robot character must exist');

    const charStat = fs.statSync(publicCharacter);
    assert.ok(charStat.size > 10000, 'robot character image must be non-empty valid asset');
  });

  test('OyoPasal AI Badge 2: App.tsx strictly isolates ChatConcierge to Customer Storefront', () => {
    const appContent = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');

    // Verify portal routes check
    assert.ok(appContent.includes("location.pathname.startsWith('/seller')"));
    assert.ok(appContent.includes("location.pathname.startsWith('/admin')"));
    assert.ok(appContent.includes("location.pathname.startsWith('/rider')"));

    // Verify ChatConcierge is conditionally mounted
    assert.ok(
      appContent.includes('{!isPortalRoute && <ChatConcierge />}'),
      'ChatConcierge must be guarded by {!isPortalRoute && <ChatConcierge />}'
    );
  });

  test('OyoPasal AI Badge 3: ChatConcierge.tsx implements internal route guard for strict isolation', () => {
    const conciergeContent = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
      'utf-8'
    );

    assert.ok(conciergeContent.includes('const location = useLocation();'));
    assert.ok(conciergeContent.includes("location.pathname.startsWith('/seller')"));
    assert.ok(conciergeContent.includes("location.pathname.startsWith('/admin')"));
    assert.ok(conciergeContent.includes("location.pathname.startsWith('/rider')"));
    assert.ok(conciergeContent.includes('if (isVendorOrPortalRoute) {'));
    assert.ok(conciergeContent.includes('return null;'));
  });

    test('OyoPasal AI Badge 4: Floating launcher badge uses full-body robot character, glowing styles, and tooltip', () => {
      const conciergeContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
        'utf-8'
      );

      assert.ok(conciergeContent.includes('/assets/images/oyopasal_robot_character.png'));
      assert.ok(conciergeContent.includes('data-testid="chat-concierge-trigger"'));
      assert.ok(conciergeContent.includes('Ask OyoPasal AI'));
      assert.ok(conciergeContent.includes('animate-gentle-float'));
      assert.ok(conciergeContent.includes('animate-drop-glow'));
      assert.ok(conciergeContent.includes('h-16 sm:h-20'));
    });

    test('OyoPasal AI Badge 5: Sleek quick-action pills and natural human greeting copy', () => {
      const conciergeContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
        'utf-8'
      );
      const translationsContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/i18n/translations.ts'),
        'utf-8'
      );

      // Sleek 3-pill quick actions
      assert.ok(conciergeContent.includes('Nearby deals'));
      assert.ok(conciergeContent.includes('Track my order'));
      assert.ok(conciergeContent.includes('Browse stores'));
      assert.equal(conciergeContent.includes('Find Products'), false);
      assert.equal(conciergeContent.includes('Shopping Assistance'), false);

      // Human welcome message and clean input placeholder
      assert.ok(
        translationsContent.includes('Namaste! Looking for something specific today, or want to check nearby stores in {area}?')
      );
      assert.ok(
        translationsContent.includes('Ask about products, stores, or orders...')
      );
    });

    test('OyoPasal AI Badge 6: Zero chatbot triggers, links, or components in Vendor Portal', () => {
      const sellerFiles = [
        'src/pages/seller/SellerPortalPage.tsx',
        'src/components/seller/SellerAuthView.tsx',
        'src/components/seller/SellerOrdersTab.tsx',
        'src/components/seller/SellerCatalogTab.tsx',
        'src/components/seller/SellerSettingsTab.tsx',
        'src/components/seller/StoreProfileSetupTab.tsx',
      ];

      for (const file of sellerFiles) {
        const content = fs.readFileSync(path.resolve(process.cwd(), file), 'utf-8');
        assert.equal(
          content.includes('<ChatConcierge'),
          false,
          `${file} must not include ChatConcierge`
        );
        assert.equal(
          content.includes('chat-concierge-trigger'),
          false,
          `${file} must not include chatbot launcher trigger`
        );
        assert.equal(
          content.includes('oyopasal_ai_robot_avatar'),
          false,
          `${file} must not reference chatbot avatar`
        );
      }
    });

    test('OyoPasal AI Badge 7: Chat drawer header matches OyoPasal Assistant design and removes debug/caption clutter', () => {
      const conciergeContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/layout/ChatConcierge.tsx'),
        'utf-8'
      );

      // Verify header matches required emerald-to-slate styling
      assert.ok(
        conciergeContent.includes('from-emerald-950/80 to-slate-900'),
        'Header must feature emerald-to-slate dark gradient'
      );
      assert.ok(
        conciergeContent.includes('rounded-[24px]'),
        'Drawer must feature 24px rounded corners'
      );
      assert.ok(
        conciergeContent.includes('OyoPasal Assistant'),
        'Header title must be "OyoPasal Assistant"'
      );
      assert.ok(
        conciergeContent.includes('Active'),
        'Header status must show "Active"'
      );
      assert.equal(
        conciergeContent.includes('border-dashed'),
        false,
        'Widget must not include border-dashed debug borders'
      );

      // Verify bottom caption bar is completely removed from footer
      assert.equal(
        conciergeContent.includes('chat.poweredBy'),
        false,
        'Footer must not render chat.poweredBy caption'
      );
      assert.equal(
        conciergeContent.includes('chat.valleyGrounded'),
        false,
        'Footer must not render chat.valleyGrounded caption'
      );
      assert.equal(
        conciergeContent.includes('Live Store & Location Synced'),
        false,
        'Footer must not render "Live Store & Location Synced"'
      );
    });


