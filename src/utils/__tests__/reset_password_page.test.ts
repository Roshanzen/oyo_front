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

test('ResetPasswordPage reads uidb64/uid and token from URL params and validates before submitting', () => {
  const page = readFront('src/pages/auth/ResetPasswordPage.tsx');
  const routes = readFront('src/routes/AppRoutes.tsx');

  assert.ok(page.includes("searchParams.get('uidb64')"));
  assert.ok(page.includes("searchParams.get('uid')"));
  assert.ok(page.includes("searchParams.get('token')"));
  assert.ok(page.includes('useParams'));
  assert.ok(page.includes('hasRequiredParams'));
  assert.ok(page.includes('authService.confirmPasswordReset'));
  assert.ok(page.includes('missing required parameters'));

  assert.ok(routes.includes('path="/reset-password"'));
  assert.ok(routes.includes('path="/reset-password/:uidb64/:token"'));
  assert.ok(routes.includes('ResetPasswordPage'));
});
