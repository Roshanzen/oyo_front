import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { translateCategoryName } from '../../i18n/translations';

test('translateCategoryName safely handles undefined/null inputs in both en and ne', () => {
  assert.equal(translateCategoryName(undefined, undefined, 'en'), '');
  assert.equal(translateCategoryName(undefined, undefined, 'ne'), '');
  assert.equal(translateCategoryName(null, 'Fashion', 'ne'), 'फेसन र आधारभूत');
  assert.equal(translateCategoryName('fashion', undefined, 'ne'), 'फेसन र आधारभूत');
});

test('SellerVisualSummary normalizes category_breakdown name/category and guards App root with ErrorBoundary', () => {
  const summarySource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/seller/SellerVisualSummary.tsx'),
    'utf-8'
  );
  assert.match(summarySource, /String\(\(c as any\)\?\.category \|\| \(c as any\)\?\.name \|\| 'General'\)/);
  assert.match(summarySource, /key=\{`\$\{cat\.category\}-\$\{idx\}`\}/);

  const appSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/App.tsx'),
    'utf-8'
  );
  assert.match(appSource, /<ErrorBoundary fallbackTitle="OyoPasal encountered a rendering issue">/);
});
