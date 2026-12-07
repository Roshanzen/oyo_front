import { useCallback } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { useAuthContext } from '../context/AuthContext';
import { useLanguageContext } from '../context/LanguageContext';
import { useToastContext } from '../context/ToastContext';
import { auth, getFirebaseAuthErrorMessage, googleAuthProvider } from '../lib/firebase';
import { authService } from '../services';
import { useCartContext } from '../context/CartContext';
import { useLocationContext } from '../context/LocationContext';
import { useWishlistContext } from '../context/WishlistContext';

export function useAuth() {
  const authCtx = useAuthContext();
  const { refreshCart } = useCartContext();
  const { refreshWishlist } = useWishlistContext();
  const { refreshAddresses } = useLocationContext();
  const { t } = useLanguageContext();
  const { showToast } = useToastContext();

  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      const data = await authService.firebaseLogin({
        id_token: token,
        full_name: cred.user.displayName || undefined,
        phone: cred.user.phoneNumber || undefined,
      });
      if (data.success && data.user) {
        const profileUser = authCtx.saveAuthSession({
          access: data.access,
          refresh: data.refresh,
          token: data.token,
          tokens: data.tokens,
          user: data.user,
        });
        authCtx.setLoginModalOpen(false);
        await Promise.all([refreshAddresses(), refreshWishlist(), refreshCart()]);
        const firstName = (profileUser.full_name || cred.user.displayName || 'Customer').split(' ')[0];
        showToast(t('toast.welcomeCustomer', { name: firstName }), 'success');
        return profileUser;
      }
      throw new Error('Google authentication failed');
    } catch (err: unknown) {
      throw new Error(getFirebaseAuthErrorMessage(err));
    }
  }, [authCtx, refreshAddresses, refreshCart, refreshWishlist, showToast, t]);

  return {
    ...authCtx,
    signInWithGoogle,
  };
}
