import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Delivery Fleet 1: AppRoutes wires Admin Fleet Console, Rider Portal, and Onboarding routes', () => {
  const routes = fs.readFileSync(path.resolve(process.cwd(), 'src/routes/AppRoutes.tsx'), 'utf-8');
  assert.equal(routes.includes('/admin/fleet'), true);
  assert.equal(routes.includes('/admin/delivery'), true);
  assert.equal(routes.includes('/rider'), true);
  assert.equal(routes.includes('/rider/apply'), true);
  assert.equal(routes.includes('/rider/track'), true);
  assert.equal(routes.includes('/rider/activate'), true);
});

test('Delivery Fleet 2: AdminFleetConsolePage implements all 5 sidebar groups and 11 live DB KPIs', () => {
  const adminFleet = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/admin/AdminFleetConsolePage.tsx'), 'utf-8');
  assert.equal(adminFleet.includes("title: 'OVERVIEW'"), true);
  assert.equal(adminFleet.includes("title: 'RIDER OPERATIONS'"), true);
  assert.equal(adminFleet.includes("title: 'FINANCE'"), true);
  assert.equal(adminFleet.includes("title: 'ANALYTICS'"), true);
  assert.equal(adminFleet.includes("title: 'SYSTEM'"), true);
  assert.equal(adminFleet.includes('total_registered_riders'), true);
  assert.equal(adminFleet.includes('pending_rider_applications'), true);
  assert.equal(adminFleet.includes('completed_deliveries_today'), true);
  assert.equal(adminFleet.includes('FleetLiveMap'), true);
  assert.equal(adminFleet.includes('RiderProfileModal'), true);
  assert.equal(adminFleet.includes('ApplicationReviewModal'), true);
  assert.equal(adminFleet.includes('AssignmentDetailModal'), true);
});

test('Delivery Fleet 3: RiderPortalPage enforces rider-only role gate without demo credentials or fake waypoints', () => {
  const riderPortal = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/admin/RiderPortalPage.tsx'), 'utf-8');
  assert.equal(riderPortal.includes('isUserRider(user)'), true);
  assert.equal(riderPortal.includes('demo_quick_login'), false);
  assert.equal(riderPortal.includes('KATHMANDU_WAYPOINTS'), false);
  assert.equal(riderPortal.includes('rider.ramesh@oyopasal.np'), false);
  assert.equal(riderPortal.includes('navigator.geolocation.watchPosition'), true);
  assert.equal(riderPortal.includes('completeRiderDelivery'), true);
  assert.equal(riderPortal.includes('reportRiderFailedDelivery'), true);
  assert.equal(riderPortal.includes('submitRiderCODSettlement'), true);
});

test('Delivery Fleet 4: deliveryService connects to all Admin, Rider, Onboarding, and Protected Doc endpoints', () => {
  const svc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/deliveryService.ts'), 'utf-8');
  assert.equal(svc.includes('/delivery/applications/apply/'), true);
  assert.equal(svc.includes('/delivery/activation/activate/'), true);
  assert.equal(svc.includes('/delivery/admin/dashboard/'), true);
  assert.equal(svc.includes('/delivery/admin/dispatch-queue/'), true);
  assert.equal(svc.includes('/delivery/admin/locations/'), true);
  assert.equal(svc.includes('/delivery/admin/cod-settlements/'), true);
  assert.equal(svc.includes('/delivery/rider/dashboard/'), true);
  assert.equal(svc.includes('/delivery/rider/location/'), true);
  assert.equal(svc.includes('/delivery/rider/assignments/'), true);
  assert.equal(svc.includes('fetchProtectedBlobUrl'), true);
  assert.equal(svc.includes('httpClient.getAdminToken()'), true);
});

test('Delivery Fleet 5: Phase 1 route alignment and case-insensitive ProtectedRoute roles', () => {
  const adminSvc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/adminService.ts'), 'utf-8');
  const orderSvc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/orderService.ts'), 'utf-8');
  const routes = fs.readFileSync(path.resolve(process.cwd(), 'src/routes/AppRoutes.tsx'), 'utf-8');
  const protectedRoute = fs.readFileSync(path.resolve(process.cwd(), 'src/routes/ProtectedRoute.tsx'), 'utf-8');

  assert.equal(adminSvc.includes('/delivery/admin/riders/${id}/'), true);
  assert.equal(adminSvc.includes('`/admin/riders/${id}/`'), false);
  assert.equal(orderSvc.includes('/delivery/agent/'), false);
  assert.equal(orderSvc.includes('/delivery/rider/profile/'), true);
  assert.equal(routes.includes('STOREFRONT_ALLOWED_ROLES'), true);
  assert.equal(protectedRoute.includes('.toUpperCase()'), true);
});
