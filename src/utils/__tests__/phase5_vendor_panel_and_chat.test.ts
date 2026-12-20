import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readSrc(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  const target = fs.existsSync(fromCwd) ? fromCwd : path.resolve(process.cwd(), 'front', relPath);
  return fs.readFileSync(target, 'utf-8');
}

test('Phase 5.1: SellerAuthView and SellerLoginModal support Remember Me, Forgot Password reset flow, and 2FA OTP prompt', () => {
  const authView = readSrc('src/components/seller/SellerAuthView.tsx');
  const loginModal = readSrc('src/components/modals/SellerLoginModal.tsx');
  const forgotPanel = readSrc('src/components/seller/SellerForgotPasswordPanel.tsx');
  const hook = readSrc('src/hooks/useSellerPortal.ts');

  assert.ok(authView.includes('rememberMe') && authView.includes('Remember me for 30 days'));
  assert.ok(authView.includes('TWO_FACTOR_REQUIRED') && authView.includes('SellerForgotPasswordPanel'));
  assert.ok(loginModal.includes('rememberMe') && loginModal.includes('TWO_FACTOR_REQUIRED') && loginModal.includes('SellerForgotPasswordPanel'));
  assert.ok(forgotPanel.includes('requestSellerForgotPasswordOtp') && forgotPanel.includes('confirmSellerForgotPasswordOtp'));
  assert.ok(forgotPanel.includes('autoComplete="one-time-code"') && forgotPanel.includes('maskedEmail'));
  assert.ok(hook.includes('remember_me: Boolean(opts?.rememberMe)') && hook.includes('otp_code'));
});

test('Phase 5.2: Customer-Vendor ChatWindow and messagingService support photo/document multipart attachments', () => {
  const msgSvc = readSrc('src/services/messagingService.ts');
  const chatWin = readSrc('src/components/chat/ChatWindow.tsx');

  assert.ok(msgSvc.includes('new FormData()') && msgSvc.includes("formData.append('file', payload.file)"));
  assert.ok(chatWin.includes('Paperclip') && chatWin.includes('.jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx'));
  assert.ok(chatWin.includes('msg.attachment_url') && chatWin.includes('msg.attachment_name'));
  // Ensure Lucide SVG check icons are wrapped in span[title] cleanly without SVG prop errors
  assert.ok(chatWin.includes('<span title={msg.is_read ? \'Read\' : \'Delivered\'}>'));
});

test('Phase 5.3: SellerPortalPage implements all 10 Control Panel sidebar modules and Web Audio order chime', () => {
  const portal = readSrc('src/pages/seller/SellerPortalPage.tsx');
  const overview = readSrc('src/components/seller/SellerDashboardOverview.tsx');
  const hook = readSrc('src/hooks/useSellerPortal.ts');

  for (const navLabel of [
    'Dashboard',
    'Products',
    'Orders',
    'Inventory',
    'Store Management',
    'Customers',
    'Earnings & Payments',
    'Marketing',
    'Delivery',
    'Reports',
  ]) {
    assert.ok(portal.includes(`'${navLabel}'`), `Missing nav label: ${navLabel}`);
  }

  for (const kpi of [
    "Today's Sales",
    'Monthly Sales',
    'Total Sales',
    'Total Earnings',
    'Available Balance',
    'Pending Payout',
    'Total Orders',
    'Pending Orders',
    'Processing Orders',
    'Completed Orders',
    'Cancelled Orders',
    'Total Products',
    'Low Stock Products',
  ]) {
    assert.ok(overview.includes(kpi), `Missing overview KPI: ${kpi}`);
  }

  assert.ok(hook.includes('playNewOrderAlertChime') && hook.includes('knownOrderIdsRef'));
});

test('Phase 5.4: Product Management supports Brand, SKU, Origin, Status, Multi-Category, SEO, Edit modal, and Bulk CSV/XLSX', () => {
  const addTab = readSrc('src/components/seller/SellerAddProductTab.tsx');
  const catalog = readSrc('src/components/seller/SellerCatalogTab.tsx');
  const editModal = readSrc('src/components/seller/SellerProductEditModal.tsx');

  assert.ok(addTab.includes('productBrand') && addTab.includes('productSku') && addTab.includes('productOrigin'));
  assert.ok(addTab.includes('extraCategorySlugs') && addTab.includes('productMetaTitle'));
  assert.ok(addTab.includes('Pending Admin Approval'));
  assert.ok(catalog.includes('downloadBulkTemplate') && catalog.includes('importBulkProducts') && catalog.includes('exportBulkProducts'));
  assert.ok(catalog.includes('onEditProduct') && catalog.includes('Pending Approval'));
  assert.ok(editModal.includes('updateSellerProduct') && editModal.includes('Multi-Category') && editModal.includes('SEO Metadata'));
});

test('Phase 5.5: Orders, Store Profile, Earnings, Customers, Marketing, and Settings 2FA modules are wired', () => {
  const orders = readSrc('src/components/seller/SellerOrdersTab.tsx');
  const invoice = readSrc('src/components/seller/SellerOrderInvoiceModal.tsx');
  const profile = readSrc('src/components/seller/StoreProfileSetupTab.tsx');
  const earnings = readSrc('src/components/seller/SellerEarningsTab.tsx');
  const customers = readSrc('src/components/seller/SellerCustomersTab.tsx');
  const marketing = readSrc('src/components/seller/SellerMarketingTab.tsx');
  const settings = readSrc('src/components/seller/SellerSettingsTab.tsx');

  assert.ok(orders.includes('Cancelled') && orders.includes('Refunded') && orders.includes('SellerOrderInvoiceModal'));
  assert.ok(orders.includes('i.image_url') && invoice.includes('window.print()'));

  assert.ok(profile.includes('<MapPinPicker') && profile.includes('whatsapp_number') && profile.includes('pickup_enabled'));
  assert.ok(profile.includes('holiday_schedule') && profile.includes('service_areas') && profile.includes('return_policy'));

  assert.ok(earnings.includes('requestSellerWithdrawal') && earnings.includes('downloadFinancialStatement'));
  assert.ok(customers.includes('getSellerCustomers') && customers.includes('Repeat Customers Only'));
  assert.ok(marketing.includes('createSellerCoupon') && marketing.includes('createSellerCampaignRequest') && marketing.includes('Best Selling Product Report'));
  assert.ok(settings.includes('changePassword') && settings.includes('setupTwoFactor') && settings.includes('verifyTwoFactor'));
});
