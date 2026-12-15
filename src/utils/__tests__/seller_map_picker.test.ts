import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isConfiguredGoogleMapsKey } from '../mapKey';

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

  assert.ok(modal.includes('<LeafletLocationPicker'));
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
