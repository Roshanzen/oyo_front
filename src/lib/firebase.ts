import { FirebaseOptions, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import defaultFirebaseConfig from '../../firebase-applet-config.json';

const env =
  (typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, string | undefined> }).env) ||
  {};

const resolvedAppId = (env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId || '').trim();

export const firebaseConfig: FirebaseOptions = {
  apiKey: (env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey || '').trim(),
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain || '').trim(),
  projectId: (env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId || '').trim(),
  storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET || defaultFirebaseConfig.storageBucket || '').trim(),
  messagingSenderId: (
    env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    defaultFirebaseConfig.messagingSenderId ||
    ''
  ).trim(),
  ...(resolvedAppId ? { appId: resolvedAppId } : {}),
};

export const GOOGLE_OAUTH_CLIENT_ID = (
  env.VITE_GOOGLE_CLIENT_ID ||
  defaultFirebaseConfig.oAuthClientId ||
  ''
).trim();

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

const POPUP_CANCEL_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
]);

export function isFirebasePopupCancelledError(error: unknown): boolean {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  return typeof code === 'string' && POPUP_CANCEL_CODES.has(code);
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Authentication settings.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled for this Firebase project.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Google Sign-In. Please check your connection.';
    case 'auth/invalid-api-key':
      return 'Firebase API key configuration is invalid.';
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return 'Google sign-in was cancelled or unavailable.';
  }
}
