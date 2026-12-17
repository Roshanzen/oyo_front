import React, { useCallback, useContext, useEffect, useState } from 'react';
import { APP_CONFIG } from '../config';
import { authService, httpClient } from '../services';
import { CustomerLoginPayload, CustomerRegisterPayload, UserProfile } from '../types';
import { safeStorage, isUserAdmin } from '../utils';
import { createHmrContext } from './createHmrContext';
import { useCartContext } from './CartContext';
import { useLanguageContext } from './LanguageContext';
import { useLocationContext } from './LocationContext';
import { useToastContext } from './ToastContext';
import { useWishlistContext } from './WishlistContext';

export interface SaveAuthSessionPayload {
  access?: string;
  refresh?: string;
  token?: string;
  tokens?: { access?: string; refresh?: string };
  user: UserProfile;
}

export interface AuthContextType {
  user: UserProfile | null;
  setUserDirect: (user: UserProfile | null) => void;
  saveAuthSession: (payload: SaveAuthSessionPayload) => UserProfile;
  adminUser: UserProfile | null;
  loginAdmin: (payload: CustomerLoginPayload) => Promise<UserProfile>;
  logoutAdmin: () => void;
  loginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
  loginCustomer: (payload: CustomerLoginPayload) => Promise<UserProfile>;
  loginRider: (payload: CustomerLoginPayload) => Promise<UserProfile>;
  registerCustomer: (payload: CustomerRegisterPayload) => Promise<UserProfile>;
  logoutCustomer: () => void;
}

const AuthContext = createHmrContext<AuthContextType>('AuthContext');

const VENDOR_ONLY_ROLES = new Set(['VENDOR', 'VENDOR_OWNER', 'VENDOR_STAFF', 'SELLER']);
const ADMIN_ROLES = new Set(['SUPER_ADMIN', 'ADMIN', 'OPERATIONS_ADMIN', 'SUPPORT_ADMIN', 'FINANCE_ADMIN']);

function normalizeCustomerUserProfile(rawUser: UserProfile): UserProfile {
  return {
    ...rawUser,
    vendor: (rawUser as any)?.vendor || null,
    has_vendor_access: Boolean(
      (rawUser as any)?.vendor ||
      (rawUser as any)?.has_vendor_access
    ),
    rider: (rawUser as any)?.rider || null,
    has_rider_access: Boolean((rawUser as any)?.has_rider_access),
    is_rider: Boolean((rawUser as any)?.is_rider),
  };
}

export function extractSessionTokens(payload: Partial<SaveAuthSessionPayload>) {
  const access = payload.access || payload.token || payload.tokens?.access || payload.user?.token || '';
  const refresh = payload.refresh || payload.tokens?.refresh || '';
  return { access, refresh };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguageContext();
  const { showToast } = useToastContext();
  const { refreshCart } = useCartContext();
  const { refreshWishlist } = useWishlistContext();
  const { refreshAddresses, setAddresses } = useLocationContext();

  const [user, setUser] = useState<UserProfile | null>(() => {
    const hasAccessOrRefresh = Boolean(httpClient.getToken() || httpClient.getRefreshToken());
    if (!hasAccessOrRefresh) return null;
    const cached = safeStorage.getJson<UserProfile>(APP_CONFIG.STORAGE_KEYS.CUSTOMER_USER);
    if (!cached) return null;
    const roleStr = String(cached.role || '').toUpperCase();
    if (VENDOR_ONLY_ROLES.has(roleStr) && !ADMIN_ROLES.has(roleStr)) {
      return null;
    }
    return normalizeCustomerUserProfile(cached);
  });
  const [adminUser, setAdminUser] = useState<UserProfile | null>(() => {
    const savedAdmin = safeStorage.getJson<UserProfile>(APP_CONFIG.STORAGE_KEYS.ADMIN_SESSION);
    return httpClient.getAdminToken() && savedAdmin && isUserAdmin(savedAdmin) ? savedAdmin : null;
  });
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);

  const saveAuthSession = useCallback(
    (payload: SaveAuthSessionPayload): UserProfile => {
      const { access, refresh } = extractSessionTokens(payload);
      if (access) {
        httpClient.setToken(access);
      }
      if (refresh) {
        httpClient.setRefreshToken(refresh);
      }
      const profileUser = normalizeCustomerUserProfile(payload.user);
      setUser(profileUser);
      safeStorage.setJson(APP_CONFIG.STORAGE_KEYS.CUSTOMER_USER, profileUser);
      safeStorage.set(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN, 'true');
      return profileUser;
    },
    []
  );

  useEffect(() => {
    const restoreUser = async () => {
      const hasToken = Boolean(httpClient.getToken());
      const hasRefresh = Boolean(httpClient.getRefreshToken());
      if (hasToken || hasRefresh) {
        try {
          if (!hasToken && hasRefresh) {
            const refreshed = await authService.refreshCustomerToken(httpClient.getRefreshToken()!);
            const nextAccess = refreshed.access || refreshed.token;
            if (nextAccess) httpClient.setToken(nextAccess);
            if (refreshed.refresh) httpClient.setRefreshToken(refreshed.refresh);
          }
          const me = await authService.getMe();
          const roleStr = String(me.role || '').toUpperCase();
          if (VENDOR_ONLY_ROLES.has(roleStr) && !ADMIN_ROLES.has(roleStr)) {
            httpClient.clearToken();
            safeStorage.remove(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN);
            setUser(null);
          } else {
            const profileUser = normalizeCustomerUserProfile(me);
            setUser(profileUser);
            safeStorage.setJson(APP_CONFIG.STORAGE_KEYS.CUSTOMER_USER, profileUser);
            safeStorage.set(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN, 'true');
          }
        } catch (err: unknown) {
          const status = (err as { status?: number })?.status;
          // Only log out when server rejects the session after refresh attempt (401/403)
          if (status === 401 || status === 403 || !httpClient.getToken()) {
            httpClient.clearToken();
            safeStorage.remove(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN);
            setUser(null);
          }
        }
      }

      const hasAdminToken = Boolean(httpClient.getAdminToken());
      if (hasAdminToken) {
        try {
          const adminMe = await authService.getAdminUser();
          if (isUserAdmin(adminMe)) {
            setAdminUser(adminMe);
            safeStorage.setJson(APP_CONFIG.STORAGE_KEYS.ADMIN_SESSION, adminMe);
          } else {
            httpClient.clearAdminToken();
            setAdminUser(null);
          }
        } catch {
          httpClient.clearAdminToken();
          setAdminUser(null);
        }
      }
    };
    restoreUser();
  }, []);

  const setUserDirect = useCallback(
    (newUser: UserProfile | null) => {
      if (newUser) {
        const roleStr = String(newUser.role || '').toUpperCase();
        if (VENDOR_ONLY_ROLES.has(roleStr) && !ADMIN_ROLES.has(roleStr)) {
          httpClient.clearToken();
          safeStorage.remove(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN);
          setUser(null);
          return;
        }
        const profileUser = saveAuthSession({ token: newUser.token, user: newUser });
        refreshAddresses();
        refreshWishlist();
        refreshCart();
        return profileUser;
      } else {
        setUser(null);
        httpClient.clearToken();
        safeStorage.remove(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN);
      }
    },
    [refreshAddresses, refreshWishlist, refreshCart, saveAuthSession]
  );

  const loginCustomer = useCallback(
    async (payload: CustomerLoginPayload): Promise<UserProfile> => {
      try {
        const res = await authService.loginCustomer(payload);
        const roleStr = String(res.user?.role || '').toUpperCase();
        if (VENDOR_ONLY_ROLES.has(roleStr) && !ADMIN_ROLES.has(roleStr)) {
          httpClient.clearToken();
          safeStorage.remove(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN);
          throw new Error('This account is registered as a Merchant/Vendor. Please sign in via the Merchant Portal at /seller.');
        }

        const profileUser = saveAuthSession({
          ...res,
          user: {
            ...res.user,
            vendor: (res.user as any)?.vendor || (res as any)?.vendor || null,
          },
        });
        setLoginModalOpen(false);
        await Promise.all([refreshAddresses(), refreshWishlist(), refreshCart()]);
        showToast(t('toast.welcomeCustomer', { name: res.user.full_name.split(' ')[0] }), 'success');
        return profileUser;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Login failed';
        showToast(msg, 'error');
        throw err;
      }
    },
    [refreshAddresses, refreshCart, refreshWishlist, saveAuthSession, showToast, t]
  );

  const loginRider = useCallback(
    async (payload: CustomerLoginPayload): Promise<UserProfile> => {
      try {
        const res = await authService.loginRider(payload);
        const profileUser = saveAuthSession({
          ...res,
          user: {
            ...res.user,
            rider: (res.user as any)?.rider || (res as any)?.rider || null,
            has_rider_access: Boolean((res.user as any)?.has_rider_access),
            is_rider: Boolean((res.user as any)?.is_rider ?? true),
          },
        });
        showToast(`Welcome back, ${res.user.full_name}`, 'success');
        return profileUser;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Rider login failed';
        showToast(msg, 'error');
        throw err;
      }
    },
    [saveAuthSession, showToast]
  );

  const registerCustomer = useCallback(
    async (payload: CustomerRegisterPayload): Promise<UserProfile> => {
      try {
        const res = await authService.registerCustomer(payload);
        const profileUser = saveAuthSession({
          ...res,
          user: {
            ...res.user,
            vendor: (res.user as any)?.vendor || (res as any)?.vendor || null,
          },
        });
        setLoginModalOpen(false);
        await Promise.all([refreshAddresses(), refreshWishlist(), refreshCart()]);
        showToast(t('toast.welcomeCustomer', { name: res.user.full_name.split(' ')[0] }), 'success');
        return profileUser;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Registration failed';
        showToast(msg, 'error');
        throw err;
      }
    },
    [refreshAddresses, refreshCart, refreshWishlist, saveAuthSession, showToast, t]
  );

  const loginAdmin = useCallback(
    async (payload: CustomerLoginPayload): Promise<UserProfile> => {
      try {
        const res = await authService.loginAdmin(payload);
        if (!isUserAdmin(res.user)) {
          throw new Error('This account does not have administrator privileges for /admin.');
        }
        const { access } = extractSessionTokens(res);
        const adminAccess = access || res.token;
        if (adminAccess) {
          httpClient.setAdminToken(adminAccess);
        }
        setAdminUser(res.user);
        safeStorage.setJson(APP_CONFIG.STORAGE_KEYS.ADMIN_SESSION, res.user);
        showToast(`Signed in to Admin Console (${res.user.email})`, 'success');
        return res.user;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Admin sign-in failed';
        showToast(msg, 'error');
        throw err;
      }
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    if (httpClient.getAdminToken()) {
      authService.logoutAdmin().catch(() => {});
    }
    httpClient.clearAdminToken();
    setAdminUser(null);
    showToast('Signed out of Admin Console', 'info');
  }, [showToast]);

  const logoutCustomer = useCallback(() => {
    if (httpClient.getToken()) {
      authService.logoutCustomer().catch(() => {});
    }
    httpClient.clearToken();
    setUser(null);
    setAddresses([]);
    safeStorage.remove(APP_CONFIG.STORAGE_KEYS.CUSTOMER_LOGGED_IN);
    refreshCart();
    refreshWishlist();
    showToast(t('toast.signedOutCustomer'), 'info');
  }, [refreshCart, refreshWishlist, setAddresses, showToast, t]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUserDirect,
        saveAuthSession,
        adminUser,
        loginAdmin,
        logoutAdmin,
        loginModalOpen,
        setLoginModalOpen,
        loginCustomer,
        loginRider,
        registerCustomer,
        logoutCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within an AuthProvider');
  return ctx;
}
