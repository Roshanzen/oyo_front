import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getDistrictOptions, getMunicipalityOptions } from '../nepalLocations';

function frontRoot(): string {
  const cwd = process.cwd();
  return fs.existsSync(path.join(cwd, 'src')) ? cwd : path.join(cwd, 'front');
}

function readFront(relPath: string): string {
  return fs.readFileSync(path.join(frontRoot(), relPath), 'utf-8');
}

test('Partner Portal 1: Store Location & GPS Map uses unified Light Mode styling, matching select chevrons, and overflow-visible containers', () => {
  const page = readFront('src/pages/seller/BecomeSellerPage.tsx');

  // Light-mode labels & map search input
  assert.ok(page.includes('className="block text-xs font-bold text-slate-700"'));
  assert.ok(page.includes('border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'));
  assert.ok(page.includes('className="text-[11px] text-slate-500 mt-1.5"'));

  // Province, District, and Municipality use matching selects with ChevronDown icons
  assert.ok(page.includes('id="store-province"') && page.includes('id="store-district"') && page.includes('id="store-municipality"'));
  assert.ok((page.match(/ChevronDown/g) || []).length >= 4);
  assert.ok(page.includes('appearance-none w-full pl-4 pr-10'));

  // Container overflow safety
  assert.ok(page.includes('overflow-visible'));

  // Nepal location helper preserves custom/GPS-detected values
  const districts = getDistrictOptions('Madhesh Province', 'Siraha');
  assert.ok(districts.includes('Siraha'));
  const customDistricts = getDistrictOptions('Bagmati Province', 'Custom Hill District');
  assert.equal(customDistricts[0], 'Custom Hill District');

  const munis = getMunicipalityOptions('Siraha', 'Lahan Municipality');
  assert.ok(munis.includes('Lahan Municipality'));
  const customMunis = getMunicipalityOptions('Kathmandu', 'Detected Local Ward');
  assert.equal(customMunis[0], 'Detected Local Ward');
});

test('Partner Portal 2: Seller Login modals and inline Merchant Password Reset have dark theme, view swap, vertical layout, and viewport guards', () => {
  const forgotPanel = readFront('src/components/seller/SellerForgotPasswordPanel.tsx');
  const becomeModal = readFront('src/components/modals/BecomeSellerModal.tsx');
  const sellerModal = readFront('src/components/modals/SellerLoginModal.tsx');
  const authView = readFront('src/components/seller/SellerAuthView.tsx');
  const globalsCss = readFront('src/styles/globals.css');

  // Cohesive dark theme + confirmation alert banner
  assert.ok(forgotPanel.includes('dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700'));
  assert.ok(forgotPanel.includes('dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60'));

  // Vertical stack, explicit New Password label + toggle, disabled input contrast
  assert.ok(forgotPanel.includes('flex flex-col gap-3'));
  assert.ok(forgotPanel.includes('New Password') && forgotPanel.includes('showNewPassword'));
  assert.ok(forgotPanel.includes('dark:disabled:bg-slate-800/50') && forgotPanel.includes('dark:disabled:text-slate-400'));

  // Login vs Reset Password swap (no cluttered duplicate inputs) & modal viewport guard
  assert.ok(becomeModal.includes('{showForgotNotice ? ('));
  assert.ok(becomeModal.includes('max-h-[90vh] overflow-y-auto my-auto'));
  assert.ok(sellerModal.includes('{showForgotNotice ? ('));
  assert.ok(sellerModal.includes('max-h-[90vh] overflow-y-auto my-auto'));
  assert.ok(authView.includes('{showForgotNotice ? ('));

  // :-webkit-autofill override
  assert.ok(globalsCss.includes('input:-webkit-autofill') && globalsCss.includes('.dark input:-webkit-autofill'));
});
