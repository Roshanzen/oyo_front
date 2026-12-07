import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const adminServicePath = path.resolve(process.cwd(), 'src/services/adminService.ts');
const useAdminPortalPath = path.resolve(process.cwd(), 'src/hooks/useAdminPortal.ts');
const overviewTabPath = path.resolve(process.cwd(), 'src/components/admin/AdminOverviewTab.tsx');
const sellersTabPath = path.resolve(process.cwd(), 'src/components/admin/AdminSellersTab.tsx');
const ordersTabPath = path.resolve(process.cwd(), 'src/components/admin/AdminOrdersDispatchTab.tsx');
const cmsTabPath = path.resolve(process.cwd(), 'src/components/admin/AdminCmsTab.tsx');
const adsTabPath = path.resolve(process.cwd(), 'src/components/admin/AdminAdsTab.tsx');

test('Admin API Integration 1: adminService targets /admin/overview/, /admin/sellers/, /admin/orders/, and /delivery/admin/riders/', () => {
  const src = fs.readFileSync(adminServicePath, 'utf-8');

  assert.ok(src.includes('/admin/overview/'), 'getAdminOverview must call /admin/overview/');
  assert.ok(src.includes('/admin/sellers/'), 'getAdminSellers must call /admin/sellers/');
  assert.ok(src.includes('/admin/orders/'), 'getAdminOrders must call /admin/orders/');
  assert.ok(src.includes('/delivery/admin/riders/'), 'getAdminRiders must call /delivery/admin/riders/');
  assert.ok(src.includes('/delivery/admin/assignments/'), 'assignRiderToOrder must integrate with /delivery/admin/assignments/');
});

test('Admin API Integration 2: useAdminPortal wires search, filters, pagination, and surfaces API errors cleanly', () => {
  const src = fs.readFileSync(useAdminPortalPath, 'utf-8');

  assert.ok(src.includes('sellerSearch') && src.includes('sellerStatusFilter') && src.includes('sellerActiveFilter'), 'useAdminPortal must manage seller search and filters');
  assert.ok(src.includes('sellersPage') && src.includes('sellersTotalPages'), 'useAdminPortal must track seller pagination');
  assert.ok(src.includes('orderSearch') && src.includes('orderStatusFilter') && src.includes('orderPaymentStatusFilter'), 'useAdminPortal must manage order search and filters');
  assert.ok(src.includes('ordersPage') && src.includes('ordersTotalPages'), 'useAdminPortal must track order pagination');
  assert.ok(src.includes('setLoadError(msg)') && src.includes("showToast(msg, 'error')"), 'API errors must be surfaced to user via error state and toast');
});

test('Admin API Integration 3: Overview, Sellers, and Orders tabs display real telemetry, filters, empty states, and pagination', () => {
  const overviewSrc = fs.readFileSync(overviewTabPath, 'utf-8');
  const sellersSrc = fs.readFileSync(sellersTabPath, 'utf-8');
  const ordersSrc = fs.readFileSync(ordersTabPath, 'utf-8');

  assert.ok(overviewSrc.includes('recent_orders') && overviewSrc.includes('recent_applications'), 'Overview tab must render recent orders and seller applications');
  assert.ok(overviewSrc.includes('cancelled_orders') && overviewSrc.includes('total_vendors'), 'Overview tab must render extended KPIs');

  assert.ok(sellersSrc.includes('onChangeSearch') && sellersSrc.includes('onChangeStatusFilter') && sellersSrc.includes('onChangeActiveFilter'), 'Sellers tab must expose search and status/active filters');
  assert.ok(sellersSrc.includes('onPageChange') && sellersSrc.includes('No sellers match the selected filters'), 'Sellers tab must render pagination and empty state');

  assert.ok(ordersSrc.includes('onChangeSearch') && ordersSrc.includes('onChangeStatusFilter') && ordersSrc.includes('onChangePaymentStatusFilter'), 'Orders tab must expose search and order/payment filters');
  assert.ok(ordersSrc.includes('delivery_status') && ordersSrc.includes('No orders match the selected filters'), 'Orders tab must display delivery status, pagination, and empty state');
});

test('Admin API Integration 4: Promotions, Coupons, and Advertisements endpoints and forms are wired with error handling', () => {
  const adminSvc = fs.readFileSync(adminServicePath, 'utf-8');
  const cmsSrc = fs.readFileSync(cmsTabPath, 'utf-8');
  const adsSrc = fs.readFileSync(adsTabPath, 'utf-8');

  assert.ok(adminSvc.includes("'/admin/promotions/'"), 'adminService must target /admin/promotions/');
  assert.ok(adminSvc.includes("'/admin/coupons/'"), 'adminService must target /admin/coupons/');
  assert.ok(adminSvc.includes("'/admin/advertisements/'"), 'adminService must target /admin/advertisements/');

  assert.ok(cmsSrc.includes('discount_type') && cmsSrc.includes('min_order_amount') && cmsSrc.includes('usage_limit'), 'CMS coupon form must configure discount type, min order, and usage limit');
  assert.ok(cmsSrc.includes('Unable to create coupon') && cmsSrc.includes('Unable to create promotion'), 'CMS forms must handle API errors cleanly via toast');
  assert.ok(adsSrc.includes('Unable to create advertisement') && adsSrc.includes('starts_at'), 'Ads form must support start/end dates and handle API errors cleanly');
});

test('Admin API Integration 5: httpClient prioritizes error.message over details.documentation (/api/docs/) on 404', async () => {
  const { httpClient, ApiRequestError } = await import('../services/httpClient'.replace('../services', '../../services'));
  const origFetch = globalThis.fetch;

  try {
    // 1. 404 with details.documentation = '/api/docs/' must report real message, NOT '/api/docs/'
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: "The requested endpoint '/api/v1/admin/missing/' was not found on this server.",
            details: { documentation: '/api/docs/', health_check: '/api/v1/health/' },
          },
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );

    await assert.rejects(
      () => httpClient.request('/admin/missing/'),
      (err: unknown) => {
        assert.ok(err instanceof ApiRequestError);
        assert.equal(err.status, 404);
        assert.notEqual(err.message, '/api/docs/');
        assert.ok(err.message.includes('not found'));
        return true;
      }
    );

    // 2. Generic message with real validation details extracts field validation message
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'An error occurred while processing your request.',
            details: { code: ['Coupon with this code already exists.'] },
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );

    await assert.rejects(
      () => httpClient.request('/admin/coupons/', { method: 'POST', body: '{}' }),
      (err: unknown) => {
        assert.ok(err instanceof ApiRequestError);
        assert.equal(err.status, 400);
        assert.equal(err.message, 'Coupon with this code already exists.');
        return true;
      }
    );

    // 3. Non-JSON 500 error returns structured 500 error without SyntaxError crash
    globalThis.fetch = async () =>
      new Response('<html>500 Internal Server Error</html>', { status: 500, headers: { 'Content-Type': 'text/html' } });

    await assert.rejects(
      () => httpClient.request('/admin/overview/', { bypassCache: true }),
      (err: unknown) => {
        assert.ok(err instanceof ApiRequestError);
        assert.equal(err.status, 500);
        assert.ok(err.message.includes('500'));
        return true;
      }
    );
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('Admin API Integration 6: All 8 missing Admin endpoints are registered in Django config/urls.py and matched in adminService.ts', () => {
  const adminSvc = fs.readFileSync(adminServicePath, 'utf-8');
  const backendUrlsPath = path.resolve(process.cwd(), '../backend/config/urls.py');
  const urlsSrc = fs.readFileSync(backendUrlsPath, 'utf-8');

  const requiredRoutes = [
    'admin/products/',
    'admin/payments/',
    'admin/refunds/',
    'admin/zones/',
    'admin/users/',
    'admin/settlements/',
    'admin/settings/',
    'admin/tickets/',
    'admin/audit-logs/',
  ];

  for (const route of requiredRoutes) {
    assert.ok(adminSvc.includes(`/${route}`), `adminService.ts must call /${route}`);
    assert.ok(urlsSrc.includes(`api/v1/${route}`), `backend/config/urls.py must register api/v1/${route}`);
  }
});
