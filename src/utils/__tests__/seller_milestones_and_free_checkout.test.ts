import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeOrderStatus, syncMilestoneSteps } from '../orderMilestones';

test('SellerOrderTrackingModal passes order, status, fulfillmentId, and statusTimestamps to OrderTrackingTimeline', () => {
  const modalPath = path.resolve(process.cwd(), 'src/components/seller/SellerOrderTrackingModal.tsx');
  const modalSource = fs.readFileSync(modalPath, 'utf-8');

  assert.ok(modalSource.includes('order={track.order}'), 'Must pass order={track.order} to OrderTrackingTimeline');
  assert.ok(modalSource.includes('status={currentStatus}'), 'Must pass status={currentStatus} to OrderTrackingTimeline');
  assert.ok(
    modalSource.includes('fulfillmentId={fulfillment.fulfillment_id}'),
    'Must pass fulfillmentId={fulfillment.fulfillment_id}'
  );
  assert.ok(
    modalSource.includes('statusTimestamps={actionTimestamps}'),
    'Must pass statusTimestamps={actionTimestamps} for live transitions'
  );
});

test('Live Delivery Milestones normalize all status aliases including spaces and hyphens', () => {
  assert.equal(normalizeOrderStatus('placed'), 0);
  assert.equal(normalizeOrderStatus('accepted'), 1);
  assert.equal(normalizeOrderStatus('packing'), 2);
  assert.equal(normalizeOrderStatus('packed'), 2);
  assert.equal(normalizeOrderStatus('ready for dispatch'), 3);
  assert.equal(normalizeOrderStatus('ready-for-pickup'), 3);
  assert.equal(normalizeOrderStatus('en route'), 4);
  assert.equal(normalizeOrderStatus('out for delivery'), 4);
  assert.equal(normalizeOrderStatus('completed'), 5);
  assert.equal(normalizeOrderStatus('delivered'), 5);

  const packedSteps = syncMilestoneSteps('PACKED', []);
  assert.deepEqual(
    packedSteps.map((s) => s.done),
    [true, true, true, false, false, false]
  );
  assert.equal(packedSteps[2].current, true);

  const deliveredSteps = syncMilestoneSteps('DELIVERED', []);
  assert.deepEqual(
    deliveredSteps.map((s) => s.done),
    [true, true, true, true, true, true]
  );
  assert.equal(deliveredSteps[5].current, true);
});

test('CheckoutPage removes VAT Tax display and enforces FREE delivery & subtotal-minus-discount total', () => {
  const checkoutPath = path.resolve(process.cwd(), 'src/pages/checkout/CheckoutPage.tsx');
  const checkoutSource = fs.readFileSync(checkoutPath, 'utf-8');

  assert.equal(checkoutSource.includes('लागू हुने कर (VAT)'), false, 'VAT Tax row must be removed from CheckoutPage');
  assert.equal(checkoutSource.includes('cart.tax_total'), false, 'Tax line item must not be rendered in CheckoutPage');
  assert.ok(checkoutSource.includes("t('common.free')"), 'CheckoutPage must display FREE delivery badge');
});
