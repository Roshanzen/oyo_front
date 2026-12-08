import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildCategoryRequestBody,
  validateCategoryImageUrl,
} from '../../services/categoryService';

function resolveFrontPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), 'front', relPath);
}

function resolveRepoPath(relPath: string): string {
  const fromCwd = path.resolve(process.cwd(), relPath);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(process.cwd(), '..', relPath);
}

test('validateCategoryImageUrl accepts valid direct image URLs and rejects Google share links', () => {
  assert.equal(validateCategoryImageUrl(''), null);
  assert.equal(
    validateCategoryImageUrl('https://cdn.example.com/categories/fashion.png'),
    null
  );
  assert.equal(validateCategoryImageUrl('/media/categories/food.jpg'), null);

  assert.notEqual(
    validateCategoryImageUrl('https://share.google/abc123xyz'),
    null
  );
  assert.notEqual(
    validateCategoryImageUrl('https://photos.app.goo.gl/xyz'),
    null
  );
  assert.notEqual(
    validateCategoryImageUrl('https://www.google.com/imgres?imgurl=foo'),
    null
  );
  assert.notEqual(validateCategoryImageUrl('not-a-valid-url'), null);
});

test('buildCategoryRequestBody builds FormData for uploaded image files and JSON otherwise', () => {
  const jsonBody = buildCategoryRequestBody({
    name: 'Fashion',
    image_url: 'https://cdn.example.com/fashion.png',
    ordering: 1,
    is_active: true,
  });
  assert.equal(typeof jsonBody, 'string');
  const parsed = JSON.parse(jsonBody as string);
  assert.equal(parsed.name, 'Fashion');
  assert.equal(parsed.image_url, 'https://cdn.example.com/fashion.png');

  const file = new File(['dummy-image-bytes'], 'fashion.png', { type: 'image/png' });
  const multipartBody = buildCategoryRequestBody({
    name: 'Fashion',
    image: file,
    is_active: true,
  });
  assert.ok(multipartBody instanceof FormData);
  assert.equal((multipartBody as FormData).get('name'), 'Fashion');
  assert.equal((multipartBody as FormData).get('is_active'), 'true');
  assert.ok((multipartBody as FormData).get('image') instanceof File);
});

test('ManageCategoriesModal renders file upload input, optional URL input, thumbnails, and edit mode', () => {
  const modalContent = fs.readFileSync(
    resolveFrontPath('src/components/modals/ManageCategoriesModal.tsx'),
    'utf-8'
  );

  assert.ok(modalContent.includes('accept="image/*"'));
  assert.ok(modalContent.includes('or paste direct image URL'));
  assert.ok(modalContent.includes('Update Category'));
  assert.ok(modalContent.includes('Edit category & image'));
  assert.ok(modalContent.includes('Live MySQL'));
  assert.ok(modalContent.includes('resolveCategoryImageUrl(cat)'));
  assert.ok(modalContent.includes('categoryService.updateCategory'));
});

test('Backend category endpoints enable MultiPartParser/FormParser and preserve partial updates', () => {
  const viewsContent = fs.readFileSync(
    resolveRepoPath('backend/apps/catalogue/views.py'),
    'utf-8'
  );
  const serializersContent = fs.readFileSync(
    resolveRepoPath('backend/apps/catalogue/serializers.py'),
    'utf-8'
  );

  assert.ok(
    viewsContent.includes('parser_classes = [JSONParser, MultiPartParser, FormParser]'),
    'Category admin views must accept multipart and form uploads alongside JSON'
  );
  assert.ok(
    viewsContent.includes('def update(self, request, *args, **kwargs):'),
    'PublicCategoryDetailView must return standardized updated category payload'
  );
  assert.ok(
    serializersContent.includes('def validate_image_url(self, value):') &&
      serializersContent.includes('share.google'),
    'CategoryCreateSerializer must validate direct image URLs'
  );
});
