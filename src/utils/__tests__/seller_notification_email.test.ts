import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('StoreProfileSetupTab includes optional Order Notification Email field keeping Store Username login note', () => {
  const filePath = path.resolve(process.cwd(), 'src/components/seller/StoreProfileSetupTab.tsx');
  const src = fs.readFileSync(filePath, 'utf-8');

  assert.ok(
    src.includes('Order Notification Email (Optional)'),
    'Must label the optional order notification email field clearly'
  );
  assert.ok(
    src.includes("formData.append('notification_email', notificationEmail.trim())"),
    'Must submit notification_email in Store Profile Setup PATCH payload'
  );
  assert.ok(
    src.includes('Seller Portal login still uses your Store Username'),
    'Must clearly note that Seller Portal login continues using Store Username'
  );
  assert.equal(
    src.includes('type="email"\n                  required'),
    false,
    'notification_email input must remain optional'
  );
});
