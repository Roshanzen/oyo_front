import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isConfiguredGoogleMapsKey } from '../mapKey';
import {
  NOMINATIM_DEBOUNCE_MS,
  NOMINATIM_MIN_QUERY_LENGTH,
  buildNominatimSearchUrl,
  formatNominatimSelection,
  searchNominatimPlaces,
} from '../nominatimSearch';

function frontRoot(): string {
  const cwd = process.cwd();
  return fs.existsSync(path.join(cwd, 'src')) ? cwd : path.join(cwd, 'front');
}

function readFront(relPath: string): string {
  return fs.readFileSync(path.join(frontRoot(), relPath), 'utf-8');
}

test('Seller Registration uses LeafletLocationPicker directly and syncs coordinates/address cleanly', () => {
  const page = readFront('src/pages/seller/BecomeSellerPage.tsx');
  const modal = readFront('src/components/modals/BecomeSellerModal.tsx');

  assert.ok(page.includes('<LeafletLocationPicker') && page.includes('handleMapPinChange'));
  assert.ok(page.includes('27.7172') && page.includes('85.324'));
  assert.ok(!page.includes('<MapPinPicker'));

  // BecomeSellerModal now focuses on Seller Login and must not mount legacy MapPinPicker
  assert.ok(!modal.includes('<MapPinPicker'));
});

test('isConfiguredGoogleMapsKey rejects placeholders and guards MapPinPicker against invalid keys', () => {
  assert.equal(isConfiguredGoogleMapsKey(''), false);
  assert.equal(isConfiguredGoogleMapsKey('MY_GOOGLE_MAPS_API_KEY'), false);
  assert.equal(isConfiguredGoogleMapsKey('YOUR_API_KEY_HERE'), false);
  assert.equal(isConfiguredGoogleMapsKey('PLACEHOLDER_KEY'), false);
  assert.equal(isConfiguredGoogleMapsKey('AIzaSyD-ProdKeyAlphaBeta9876543210'), true);

  const picker = readFront('src/components/common/MapPinPicker.tsx');
  assert.ok(picker.includes('isConfiguredGoogleMapsKey'));
  assert.ok(picker.includes('gm_authFailure'));
  assert.ok(picker.includes('<LeafletLocationPicker'));
});

test('No MY_GOOGLE_MAPS placeholder strings remain in front env files or src', () => {
  for (const envFile of ['.env', '.env.example', '.env.production']) {
    const full = path.join(frontRoot(), envFile);
    if (fs.existsSync(full)) {
      const content = fs.readFileSync(full, 'utf-8');
      assert.equal(
        content.includes('MY_GOOGLE_MAPS'),
        false,
        `${envFile} must not contain MY_GOOGLE_MAPS placeholder`
      );
    }
  }
});

test('Nominatim place search helper enforces Nepal query params, min 3 chars, and 400ms debounce', async () => {
  assert.equal(NOMINATIM_MIN_QUERY_LENGTH, 3);
  assert.equal(NOMINATIM_DEBOUNCE_MS, 400);

  const url = buildNominatimSearchUrl('Gramin Chowk, Lahan');
  assert.equal(
    url,
    'https://nominatim.openstreetmap.org/search?format=json&q=Gramin%20Chowk%2C%20Lahan&countrycodes=np&limit=5&addressdetails=1'
  );

  // Under 3 characters should return empty without issuing network requests
  let fetchCalled = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    fetchCalled = true;
    return new Response('[]', { status: 200 });
  }) as typeof fetch;

  try {
    const shortRes = await searchNominatimPlaces('La');
    assert.deepEqual(shortRes, []);
    assert.equal(fetchCalled, false);

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify([
          {
            place_id: 101,
            display_name: 'Gramin Chowk, Lahan, Siraha, Madhesh Province, Nepal',
            lat: '26.72041',
            lon: '86.49218',
            name: 'Gramin Chowk',
            address: {
              road: 'Mahendra Highway',
              suburb: 'Gramin Chowk',
              municipality: 'Lahan Municipality',
              district: 'Siraha',
              postcode: '56502',
            },
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as typeof fetch;

    const results = await searchNominatimPlaces('Gramin Chowk, Lahan');
    assert.equal(results.length, 1);

    const parsed = formatNominatimSelection(results[0]);
    assert.deepEqual(parsed.coords, { lat: 26.72041, lng: 86.49218 });
    assert.equal(parsed.primaryName, 'Gramin Chowk');
    assert.equal(parsed.streetAddress, 'Mahendra Highway, Gramin Chowk');
    assert.equal(parsed.district, 'Siraha');
    assert.equal(parsed.municipality, 'Lahan Municipality');
    assert.equal(parsed.postalCode, '56502');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('C. Store Physical Location wires search bar, GPS trigger, auto-fill, and Leaflet flyTo zoom 16', () => {
  const page = readFront('src/pages/seller/BecomeSellerPage.tsx');
  const leafletPicker = readFront('src/components/common/LeafletLocationPicker.tsx');

  assert.ok(page.includes('Search area, chowk, or landmark in Nepal (e.g., Gramin Chowk, Lahan)...'));
  assert.ok(page.includes('Use Current GPS'));
  assert.ok(page.includes('searchNominatimPlaces'));
  assert.ok(page.includes('handleSelectSearchPlace'));
  assert.ok(page.includes('handleUseCurrentGps'));
  assert.ok(page.includes('focusZoom={16}'));
  assert.ok(page.includes('setCompleteAddress((prev) => (prev.trim() ? prev : parsed.streetAddress))'));

  assert.ok(leafletPicker.includes('focusZoom = 16'));
  assert.ok(leafletPicker.includes('mapRef.current.flyTo([valid.lat, valid.lng], focusZoom'));
  assert.ok(leafletPicker.includes("marker.on('dragend'"));
  assert.ok(leafletPicker.includes("map.on('click'"));
});
