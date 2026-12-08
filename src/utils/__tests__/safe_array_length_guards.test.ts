import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractResultsArray,
  normalizePaginatedResponse,
  toSafeArray,
} from '../safeArray';

test('toSafeArray returns empty array for nullish and non-array values', () => {
  assert.deepEqual(toSafeArray(undefined), []);
  assert.deepEqual(toSafeArray(null), []);
  assert.deepEqual(toSafeArray({ results: [] }), []);
  assert.deepEqual(toSafeArray('not-an-array'), []);
  assert.deepEqual(toSafeArray(42), []);
  assert.deepEqual(toSafeArray([1, 2, 3]), [1, 2, 3]);
});

test('extractResultsArray handles raw arrays, DRF paginated payloads, and missing results', () => {
  assert.deepEqual(extractResultsArray(undefined), []);
  assert.deepEqual(extractResultsArray(null), []);
  assert.deepEqual(extractResultsArray({}), []);
  assert.deepEqual(extractResultsArray({ count: 0 }), []);
  assert.deepEqual(extractResultsArray({ results: undefined }), []);
  assert.deepEqual(extractResultsArray([{ id: 'p1' }]), [{ id: 'p1' }]);
  assert.deepEqual(extractResultsArray({ count: 1, results: [{ id: 'p2' }] }), [{ id: 'p2' }]);
  assert.deepEqual(extractResultsArray({ data: [{ id: 'p3' }] }), [{ id: 'p3' }]);
  assert.deepEqual(extractResultsArray({ data: { results: [{ id: 'p4' }] } }), [{ id: 'p4' }]);
});

test('normalizePaginatedResponse always returns a safe results array with .length', () => {
  const fromUndefined = normalizePaginatedResponse<{ id: string }>(undefined);
  assert.equal(fromUndefined.results.length, 0);
  assert.equal(fromUndefined.count, 0);
  assert.equal(fromUndefined.next, null);
  assert.equal(fromUndefined.previous, null);

  const fromMalformed = normalizePaginatedResponse<{ id: string }>({ count: 5, detail: 'Partial response' });
  assert.equal(Array.isArray(fromMalformed.results), true);
  assert.equal(fromMalformed.results.length, 0);

  const fromArray = normalizePaginatedResponse<{ id: string }>([{ id: 'v1' }, { id: 'v2' }]);
  assert.equal(fromArray.results.length, 2);
  assert.equal(fromArray.count, 2);

  const fromReviews = normalizePaginatedResponse<{ id: string }, { average_rating?: number }>({
    average_rating: 4.5,
    results: undefined,
  });
  assert.equal(fromReviews.results.length, 0);
  assert.equal(fromReviews.average_rating, 4.5);
});

test('guarded domain accessors do not throw TypeError reading length on undefined nested arrays', () => {
  const malformedSettlement: { items?: unknown[] } = {};
  assert.equal(toSafeArray(malformedSettlement.items).length, 0);

  const malformedRiderLoc: { route_trail?: Array<{ lat: number; lng: number }> } = {};
  assert.equal(toSafeArray(malformedRiderLoc.route_trail).length > 1, false);

  const malformedRiderDetail: { delivery_history?: unknown[] } = {};
  assert.equal(toSafeArray(malformedRiderDetail.delivery_history).length, 0);

  const malformedDashboard: { alerts?: unknown[]; recent_activity?: unknown[] } = {};
  assert.equal(toSafeArray(malformedDashboard.alerts).length, 0);
  assert.equal(toSafeArray(malformedDashboard.recent_activity).length, 0);

  const malformedCart: { items?: Array<{ product_id: string }> } = {};
  const found = toSafeArray<{ product_id: string }>(malformedCart.items).find((i) => i.product_id === 'x');
  assert.equal(found, undefined);
});
