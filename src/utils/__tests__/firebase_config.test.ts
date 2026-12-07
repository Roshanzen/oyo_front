import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleAuthProvider } from 'firebase/auth';
import {
  auth,
  firebaseConfig,
  getFirebaseAuthErrorMessage,
  GOOGLE_OAUTH_CLIENT_ID,
  googleAuthProvider,
  isFirebasePopupCancelledError,
} from '../../lib/firebase.ts';

test('Firebase configuration targets the new test-c647ddb0 project', () => {
  assert.equal(firebaseConfig.projectId, 'test-c647ddb0');
  assert.equal(firebaseConfig.authDomain, 'test-c647ddb0.firebaseapp.com');
  assert.equal(firebaseConfig.storageBucket, 'test-c647ddb0.firebasestorage.app');
  assert.equal(firebaseConfig.messagingSenderId, '750276886760');
  assert.equal(firebaseConfig.apiKey, 'AIzaSyABLk_2wgF_nE4MhiI1b1eXdDA8soWmsfM');
  assert.equal(
    GOOGLE_OAUTH_CLIENT_ID,
    '750276886760-p2iaiml69rpi9ditobgvbsbhg8kaf4ej.apps.googleusercontent.com'
  );
  assert.ok(auth);
  assert.ok(googleAuthProvider instanceof GoogleAuthProvider);
});

test('Old Firebase project references are absent from active config files', () => {
  const filesToCheck = ['.env', '.env.example', 'firebase-applet-config.json'];
  const forbiddenTokens = [
    'precise-hue-fc70r',
    'precise-hut-4rcf0',
    '515705198447',
    '515709198647',
    'AIzaSyAFlgF7qFExBmmOfNwYNgHTR9R8u_tyGII',
  ];

  for (const relPath of filesToCheck) {
    const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf-8');
    for (const token of forbiddenTokens) {
      assert.ok(!content.includes(token), `${relPath} must not contain old token ${token}`);
    }
  }
});

test('Google Sign-In error helper formats popup-closed and unauthorized-domain cleanly', () => {
  const closedErr = { code: 'auth/popup-closed-by-user' };
  assert.equal(isFirebasePopupCancelledError(closedErr), true);
  assert.equal(
    getFirebaseAuthErrorMessage(closedErr),
    'Google sign-in was cancelled. Please try again.'
  );

  const domainErr = { code: 'auth/unauthorized-domain' };
  assert.equal(isFirebasePopupCancelledError(domainErr), false);
  assert.match(getFirebaseAuthErrorMessage(domainErr), /not authorized for Google Sign-In/i);
});
