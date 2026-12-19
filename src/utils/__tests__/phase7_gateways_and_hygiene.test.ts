import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function frontRoot(): string {
  const cwd = process.cwd();
  return fs.existsSync(path.join(cwd, 'src')) ? cwd : path.join(cwd, 'front');
}

function readFront(relPath: string): string {
  return fs.readFileSync(path.join(frontRoot(), relPath), 'utf-8');
}

test('Phase 7.1: CheckoutPage defaults to Cash on Delivery (COD), marks eSewa/Khalti/Fonepay Coming Soon, and preserves gateway helpers', () => {
  const page = readFront('src/pages/checkout/CheckoutPage.tsx');
  const hook = readFront('src/hooks/useCheckout.ts');
  const svc = readFront('src/services/paymentService.ts');
  const types = readFront('src/types/payment.ts');

  // Cash on Delivery is selected & online wallets are disabled Coming Soon
  assert.ok(page.includes('Cash on Delivery (COD)'));
  assert.ok(page.includes('Coming Soon'));
  assert.ok(!page.includes("onClick={() => setPaymentMethod('ESEWA')}"));
  assert.ok(!page.includes("onClick={() => setPaymentMethod('KHALTI')}"));

  // Gateway challenge flow helpers remain wired cleanly
  assert.ok(page.includes('Pay via eSewa Gateway') && page.includes('submitEsewaForm'));
  assert.ok(page.includes('Pay via Khalti Gateway') && page.includes('paymentChallenge.paymentUrl'));
  assert.ok(page.includes('Cancel & Release Stock') && page.includes('handleCancelGateway'));

  assert.ok(hook.includes('actionUrl') && hook.includes('paymentUrl') && hook.includes('handleCancelGateway'));
  assert.ok(hook.includes("sessionStorage.setItem(") && hook.includes("oyo_pending_payment"));
  assert.ok(svc.includes('cancelPayment') && svc.includes('/payments/cancel/') && svc.includes('return_url'));
  assert.ok(types.includes('PaymentCancelResponse') && types.includes('actionUrl?: string | null'));
});

test('Phase 7.2: PaymentCallbackPage and AppRoutes handle /payment/callback, /checkout/success, and /checkout/failure', () => {
  const routes = readFront('src/routes/AppRoutes.tsx');
  const callbackPage = readFront('src/pages/payments/PaymentCallbackPage.tsx');

  assert.ok(routes.includes('/payment/callback'));
  assert.ok(routes.includes('/checkout/success'));
  assert.ok(routes.includes('/checkout/failure'));
  assert.ok(routes.includes('PaymentCallbackPage'));

  assert.ok(callbackPage.includes("searchParams.get('data')"));
  assert.ok(callbackPage.includes("searchParams.get('pidx')"));
  assert.ok(callbackPage.includes('paymentService.verifyPayment'));
  assert.ok(callbackPage.includes('paymentService.cancelPayment'));
});

test('Phase 7.3: Repository hygiene cleanup & .gitignore guards against clutter and secrets', () => {
  const fRoot = frontRoot();
  const repoParent = path.resolve(fRoot, '..');
  const backendRoot = path.join(repoParent, 'backend');

  // Stale zips & scratch removed
  assert.equal(fs.existsSync(path.join(repoParent, 'front.zip')), false);
  assert.equal(fs.existsSync(path.join(fRoot, 'oyo_front.zip')), false);
  assert.equal(fs.existsSync(path.join(fRoot, 'scratch')), false);

  // .gitignore files enforce build/env/cache exclusions
  const frontIgnore = fs.readFileSync(path.join(fRoot, '.gitignore'), 'utf-8');
  assert.ok(frontIgnore.includes('*.zip'));
  assert.ok(frontIgnore.includes('scratch/'));
  assert.ok(frontIgnore.includes('dist/'));
  assert.ok(frontIgnore.includes('.env*'));

  const backIgnore = fs.readFileSync(path.join(backendRoot, '.gitignore'), 'utf-8');
  assert.ok(backIgnore.includes('__pycache__/'));
  assert.ok(backIgnore.includes('*.py[cod]'));
  assert.ok(backIgnore.includes('db.sqlite3'));
  assert.ok(backIgnore.includes('.env'));
  assert.ok(backIgnore.includes('media/'));
  assert.ok(backIgnore.includes('private_media/'));
});
