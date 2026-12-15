import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readSrc(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  const target = fs.existsSync(fromCwd) ? fromCwd : path.resolve(process.cwd(), 'front', relPath);
  return fs.readFileSync(target, 'utf-8');
}

test('Phase 6.1: AdminOverviewTab displays AOV, Gross/Net Profit, Sales Growth %, Top Performing Vendors and real-time audio alerts', () => {
  const overview = readSrc('src/components/admin/AdminOverviewTab.tsx');
  const hook = readSrc('src/hooks/useAdminPortal.ts');

  assert.ok(overview.includes('Average Order Value (AOV)'));
  assert.ok(overview.includes('Gross Profit') && overview.includes('Net Profit'));
  assert.ok(overview.includes('Sales Growth (%)') && overview.includes('Top Performing Vendors'));
  assert.equal(overview.includes('uppercase'), false, 'Overview labels must avoid uppercase micro-labels');
  assert.ok(hook.includes('playNewOrderAlertChime') && hook.includes('prevAdminOrderCountRef'));
});

test('Phase 6.2: Admin Orders, Products, Vendors, and Users include full CRUD, inspection modals, store filter, and bulk CSV/XLSX', () => {
  const ordersTab = readSrc('src/components/admin/AdminOrdersDispatchTab.tsx');
  const orderModal = readSrc('src/components/admin/AdminOrderDetailModal.tsx');
  const productsTab = readSrc('src/components/admin/AdminProductsTab.tsx');
  const productModal = readSrc('src/components/admin/AdminProductFormModal.tsx');
  const sellersTab = readSrc('src/components/admin/AdminSellersTab.tsx');
  const vendorModal = readSrc('src/components/admin/AdminVendorDetailModal.tsx');
  const userModal = readSrc('src/components/admin/AdminUserDetailModal.tsx');

  assert.ok(ordersTab.includes('AdminOrderDetailModal') && orderModal.includes('getAdminOrderDetail'));
  assert.ok(productsTab.includes('AdminProductFormModal') && productsTab.includes('Pending Approval'));
  assert.ok(productsTab.includes('downloadAdminProductTemplate') && productsTab.includes('importAdminProducts'));
  assert.ok(productModal.includes('Cost Price / COGS') && productModal.includes('Featured Product'));
  assert.ok(productModal.includes('Kg') && productModal.includes('Packet'));
  assert.ok(sellersTab.includes('AdminVendorDetailModal') && vendorModal.includes('updateAdminSellerSubscription'));
  assert.ok(userModal.includes('getAdminUserDetail'));
});

test('Phase 6.3: Admin Portal includes Customer CRM, Store/Category Commissions, and Full Accounting & Reconciliation UI in Light Mode', () => {
  const portal = readSrc('src/pages/admin/AdminPortalPage.tsx');
  const customers = readSrc('src/components/admin/AdminCustomersTab.tsx');
  const commissions = readSrc('src/components/admin/AdminCommissionsTab.tsx');
  const accounting = readSrc('src/components/admin/AdminAccountingReportsTab.tsx');

  assert.ok(portal.includes("'customers'") && portal.includes("'commissions'") && portal.includes("'accounting'"));
  assert.ok(customers.includes('getAdminCustomers') && customers.includes('Repeat Customers Only'));
  assert.ok(commissions.includes('CATEGORY') && commissions.includes('VENDOR') && commissions.includes('createAdminCommission'));
  assert.ok(accounting.includes('Profit & Loss (P&L)') && accounting.includes('Balance Sheet'));
  assert.ok(accounting.includes('Daily Cash Flow') && accounting.includes('Bank Reconciliation'));
  assert.ok(accounting.includes('downloadAdminAccountingExport'));

  const forbiddenDark = /\b(?:dark:[^\s"'`]+|bg-slate-900(?!\/)|bg-slate-950(?!\/)|indigo-|violet-|purple-)\b/;
  for (const [label, src] of [
    ['AdminCustomersTab', customers],
    ['AdminCommissionsTab', commissions],
    ['AdminAccountingReportsTab', accounting],
    ['AdminOrderDetailModal', readSrc('src/components/admin/AdminOrderDetailModal.tsx')],
    ['AdminProductFormModal', readSrc('src/components/admin/AdminProductFormModal.tsx')],
    ['AdminVendorDetailModal', readSrc('src/components/admin/AdminVendorDetailModal.tsx')],
    ['AdminUserDetailModal', readSrc('src/components/admin/AdminUserDetailModal.tsx')],
  ]) {
    assert.equal(src.match(forbiddenDark), null, `Forbidden dark/purple class in ${label}`);
  }
});
