import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function readSrc(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  const target = fs.existsSync(fromCwd) ? fromCwd : path.resolve(process.cwd(), 'front', relPath);
  return fs.readFileSync(target, 'utf-8');
}

test('Phase 4.1: ProductCard and SellerAddProductTab route via SEO product slug with UUID fallback', () => {
  const card = readSrc('src/components/common/ProductCard.tsx');
  const addTab = readSrc('src/components/seller/SellerAddProductTab.tsx');

  assert.ok(card.includes('navigate(`/product/${product.slug || product.id}`)'));
  assert.ok(addTab.includes('to={`/product/${lastAddedProduct.slug || lastAddedProduct.id}`}'));
});

test('Phase 4.2: ProductDetailPage renders Specifications directly beside Customer Reviews, 360/Video/Zoom gallery, StoreComparisonPanel, and 3 recommendation sections', () => {
  const pdp = readSrc('src/pages/products/ProductDetailPage.tsx');
  const zoom = readSrc('src/components/products/ProductZoomGallery.tsx');
  const view360 = readSrc('src/components/products/Product360Viewer.tsx');
  const cmp = readSrc('src/components/products/StoreComparisonPanel.tsx');

  // Specifications tab right beside Customer Reviews tab
  const specIdx = pdp.indexOf('<span>Specifications</span>');
  const revIdx = pdp.indexOf('<span>Customer Reviews</span>');
  assert.ok(specIdx !== -1 && revIdx !== -1 && specIdx < revIdx);

  // 360, video, and zoom
  assert.ok(pdp.includes('<ProductZoomGallery'));
  assert.ok(zoom.includes('<Product360Viewer') && zoom.includes('toYouTubeEmbedUrl') && zoom.includes('zoomOrigin'));
  assert.ok(view360.includes('Auto Spin') && view360.includes('onPointerMove'));

  // Multi-store comparison
  assert.ok(pdp.includes('<StoreComparisonPanel'));
  assert.ok(cmp.includes('Compare with other stores'));
  assert.ok(cmp.includes('Best Price Seller') && cmp.includes('Nearest Available Store'));
  assert.ok(cmp.includes('Switch Seller'));

  // All 3 recommendation sections
  assert.ok(pdp.includes('Frequently Bought Together') && pdp.includes('Add Bundle to Cart'));
  assert.ok(pdp.includes('Similar Items'));
  assert.ok(pdp.includes('You might also like'));
});

test('Phase 4.3: Checkout supports Scheduled Delivery date/time pickers, Alternate Contact No., and product thumbnails in summary & receipt', () => {
  const hook = readSrc('src/hooks/useCheckout.ts');
  const page = readSrc('src/pages/checkout/CheckoutPage.tsx');
  const receipt = readSrc('src/components/orders/OrderReceiptSidebar.tsx');

  assert.ok(hook.includes("'SCHEDULED_DELIVERY'") && hook.includes('scheduledDate') && hook.includes('scheduledTimeSlot'));
  assert.ok(hook.includes('alternatePhone') && hook.includes('alternate_phone'));

  assert.ok(page.includes('id="checkout-alternate-phone"') && page.includes('Alternate Contact No.'));
  assert.ok(page.includes('id="checkout-scheduled-date"') && page.includes('id="checkout-scheduled-slot"'));
  assert.ok(page.includes('Scheduled Delivery'));
  assert.ok(page.includes('thumbUrl') && page.includes('Ordered product'));

  assert.ok(receipt.includes('itemThumb') && receipt.includes('order.scheduled_date') && receipt.includes('order.alternate_phone'));
});
