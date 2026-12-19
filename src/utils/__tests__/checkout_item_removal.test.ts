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

test('CheckoutPage renders Trash2 Remove item button beside price in Review Multi-Vendor Items', () => {
  const page = readFront('src/pages/checkout/CheckoutPage.tsx');

  assert.ok(page.includes('Trash2'), 'CheckoutPage must import and render Trash2 icon');
  assert.ok(page.includes('aria-label="Remove item"'), 'Delete button must have aria-label="Remove item"');
  assert.ok(page.includes('title="Remove item"'), 'Delete button must have tooltip title="Remove item"');
  assert.ok(
    page.includes('text-slate-400 hover:text-rose-600 hover:bg-rose-50'),
    'Delete button must apply rose hover styling'
  );
  assert.ok(
    page.includes('handleRemoveCheckoutItem(item.id)'),
    'Delete button must invoke handleRemoveCheckoutItem(item.id)'
  );
  assert.ok(
    page.includes("t('checkout.step3Title', { count: cart.item_count })"),
    'Step 3 header must bind count dynamically to cart.item_count'
  );
});

test('CheckoutPage drops empty vendor groups, exposes removeCartItem, and renders Continue Shopping when empty', () => {
  const page = readFront('src/pages/checkout/CheckoutPage.tsx');
  const hook = readFront('src/hooks/useCheckout.ts');
  const service = readFront('src/services/cartService.ts');

  assert.ok(
    page.includes('.filter((group) => Array.isArray(group.items) && group.items.length > 0)'),
    'CheckoutPage must filter out vendor groups that no longer contain items'
  );
  assert.ok(
    page.includes('Continue Shopping'),
    'Empty checkout state must display Continue Shopping CTA button'
  );
  assert.ok(
    hook.includes('removeCartItem'),
    'useCheckout hook must destructure and return removeCartItem'
  );
  assert.ok(
    service.includes("`/cart/items/${itemId}/`") && service.includes("method: 'DELETE'"),
    'cartService.removeCartItem must call DELETE /cart/items/{id}/'
  );
});

test('CheckoutPage Step 2 Delivery Speed & Slot uses compact header, 2x2 grid, and dense slot cards', () => {
  const page = readFront('src/pages/checkout/CheckoutPage.tsx');

  // Compact Step 2 header
  assert.ok(page.includes('w-5 h-5 rounded-full bg-[#059669] text-white font-bold text-[11px]'));
  assert.ok(page.includes('text-sm font-semibold text-slate-900'));
  assert.ok(page.includes('pb-2 mb-2.5 border-b'));
  assert.ok(page.includes('Schedule Delivery') && page.includes('text-xs font-semibold'));

  // 2x2 grid & compact slot card geometry
  assert.ok(page.includes('grid-cols-1 sm:grid-cols-2 gap-2'));
  assert.ok(page.includes('p-2.5 rounded-xl'));
  assert.ok(page.includes('w-7 h-7 rounded-lg') && page.includes('Clock className="w-3.5 h-3.5"'));
  assert.ok(page.includes('text-xs font-semibold leading-tight'));
  assert.ok(page.includes('px-1.5 py-0.5 text-[9px] font-bold tracking-wide'));
  assert.ok(page.includes('text-[11px] leading-snug text-slate-500'));
  assert.ok(page.includes('Standard Delivery (Office Time)'));
  assert.ok(page.includes('Morning Slot (7 AM – 9 AM)'));
});

test('CheckoutPage Step 4 enables COD by default, disables Online Payment wallets as Coming Soon, and submits cod', () => {
  const page = readFront('src/pages/checkout/CheckoutPage.tsx');
  const hook = readFront('src/hooks/useCheckout.ts');

  assert.ok(page.includes('Cash on Delivery (COD)'));
  assert.ok(page.includes('Pay with cash when your order arrives at your doorstep.'));
  assert.ok(page.includes('border-emerald-500 bg-emerald-50/50'));
  assert.ok(page.includes('Online Payment (eSewa / Khalti / Fonepay)'));
  assert.ok(page.includes('Coming Soon'));
  assert.ok(page.includes('cursor-not-allowed opacity-65'));
  assert.ok(page.includes('Digital wallet &amp; QR payments (eSewa, Khalti, Fonepay) will be available soon.'));

  assert.ok(hook.includes("payment_method: paymentMethod === 'CASH_ON_DELIVERY' ? 'cod' : paymentMethod"));
  assert.ok(hook.includes("setPaymentMethodState('CASH_ON_DELIVERY')"));
});
