import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AVG_RIDER_SPEED_KMH,
  BASE_PREP_MINS,
  ROAD_ROUTING_MULTIPLIER,
  calculateDynamicDeliveryEta,
  calculateScaledDeliveryFee,
  computeDeliveryEtaFromRoadKm,
  formatRoadDistance,
} from '../deliveryEta';
import { calculateDistanceInKm } from '../distance';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

test('calculateDynamicDeliveryEta returns "Set location for ETA" when customer location is unset', () => {
  const res = calculateDynamicDeliveryEta({
    customerCoords: null,
    storeCoords: { lat: 27.7172, lng: 85.324 },
  });

  assert.equal(res.hasCustomerLocation, false);
  assert.equal(res.needsLocation, true);
  assert.equal(res.distanceKm, null);
  assert.equal(res.distanceLabel, 'Set location for ETA');
  assert.equal(res.etaLabel, 'Set location for ETA');
});

test('calculateDynamicDeliveryEta returns "Distance unavailable" when store coordinates are missing', () => {
  const res = calculateDynamicDeliveryEta({
    customerCoords: { lat: 27.7172, lng: 85.324 },
    storeCoords: null,
  });

  assert.equal(res.hasCustomerLocation, true);
  assert.equal(res.hasStoreLocation, false);
  assert.equal(res.distanceKm, null);
  assert.equal(res.distanceLabel, 'Distance unavailable');
  assert.equal(res.etaLabel, 'Distance unavailable');
});

test('formatRoadDistance formats sub-1 km distances in meters and >= 1 km in decimal km', () => {
  assert.equal(formatRoadDistance(0.65), '650 m');
  assert.equal(formatRoadDistance(2.44), '2.4 km');
});

test('computeDeliveryEtaFromRoadKm uses 10 min base + 22 km/h rider speed and 8 min spread', () => {
  const etaShort = computeDeliveryEtaFromRoadKm(0.5);
  assert.equal(etaShort.minMins, 12);
  assert.equal(etaShort.maxMins, 20);
  assert.equal(etaShort.etaLabel, '12\u201320 mins');

  const roadKm = 2.4;
  const expectedTransit = Math.ceil((roadKm / AVG_RIDER_SPEED_KMH) * 60);
  const expectedMin = Math.max(12, BASE_PREP_MINS + expectedTransit);
  const etaMedium = computeDeliveryEtaFromRoadKm(roadKm);
  assert.equal(etaMedium.minMins, expectedMin);
  assert.equal(etaMedium.maxMins, expectedMin + 8);
  assert.equal(etaMedium.etaLabel, `${expectedMin}\u2013${expectedMin + 8} mins`);
});

test('calculateDynamicDeliveryEta applies 1.32x road factor and updates ETA monotonically with distance', () => {
  const cust = { lat: 27.7172, lng: 85.324 };
  const nearStore = { lat: 27.72, lng: 85.325 };
  const farStore = { lat: 27.6644, lng: 85.3188 };

  const nearRaw = calculateDistanceInKm(cust.lat, cust.lng, nearStore.lat, nearStore.lng);
  const nearRes = calculateDynamicDeliveryEta({ customerCoords: cust, storeCoords: nearStore });
  const farRes = calculateDynamicDeliveryEta({ customerCoords: cust, storeCoords: farStore });

  assert.equal(ROAD_ROUTING_MULTIPLIER, 1.32);
  assert.ok(Math.abs((nearRes.roadKm ?? 0) - nearRaw * 1.32) < 1e-6);
  assert.match(nearRes.distanceLabel, /^\d+\s+m$/);
  assert.match(farRes.distanceLabel, /^\d+\.\d+\s+km$/);
  assert.ok(farRes.estimatedMinutes > nearRes.estimatedMinutes);
});

test('calculateScaledDeliveryFee scales by roadKm and waives above threshold', () => {
  assert.equal(calculateScaledDeliveryFee(2.0, 400, 999), 49);
  assert.equal(calculateScaledDeliveryFee(4.5, 400, 999), 69);
  assert.equal(calculateScaledDeliveryFee(8.0, 400, 999), 99);
  assert.equal(calculateScaledDeliveryFee(8.0, 1200, 999), 0);
});

test('UI & Context wiring checks: oyopasal_customer_location persistence, ?lat=&lng= API params, and clean ProductCard ETA below image', () => {
  const ctxSource = fs.readFileSync(resolveFrontPath('src/context/LocationContext.tsx'), 'utf-8');
  const homeDataSource = fs.readFileSync(resolveFrontPath('src/hooks/useHomeData.ts'), 'utf-8');
  const cardSource = fs.readFileSync(resolveFrontPath('src/components/common/ProductCard.tsx'), 'utf-8');

  assert.match(ctxSource, /oyopasal_customer_location/);
  assert.doesNotMatch(ctxSource, /27\.7033/);
  assert.match(ctxSource, /const effectiveCustomerCoords = customerCoordinates;/);
  assert.match(homeDataSource, /customerCoordinates/);
  assert.doesNotMatch(cardSource, /Bottom image overlay pill/);
  assert.match(cardSource, /MapPin/);
  assert.match(cardSource, /setLocationModalOpen\(true\)/);
  assert.match(cardSource, /distanceInfo\?\.distanceText\} · \{distanceInfo\?\.etaText\}/);
});
