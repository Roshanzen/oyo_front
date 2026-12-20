import {
  CustomerLoginPayload,
  CustomerRegisterPayload,
  SellerLoginPayload,
  UserProfile,
  Vendor,
  VendorRegisterPayload,
} from '../types';
import { httpClient } from './httpClient';

export interface AuthSessionResponse {
  success?: boolean;
  token?: string;
  access?: string;
  refresh?: string;
  tokens?: { access?: string; refresh?: string };
  user: UserProfile;
}

export const authService = {
  registerCustomer(data: CustomerRegisterPayload): Promise<AuthSessionResponse & { token: string }> {
    return httpClient.request('/auth/register-customer/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  registerVendor(data: VendorRegisterPayload): Promise<{ success: boolean; message: string; user?: UserProfile; vendor?: Vendor }> {
    return httpClient.request('/auth/register-vendor/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  loginCustomer(data: CustomerLoginPayload): Promise<AuthSessionResponse & { token: string }> {
    return httpClient.request('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  firebaseLogin(data: {
    id_token: string;
    full_name?: string;
    phone?: string;
  }): Promise<AuthSessionResponse & { success: boolean; token: string }> {
    return httpClient.request('/auth/firebase-login/', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
    });
  },

  refreshCustomerToken(refresh: string): Promise<{ access?: string; token?: string; refresh?: string }> {
    return httpClient.request('/auth/token/refresh/', {
      method: 'POST',
      body: JSON.stringify({ refresh }),
      skipAuth: true,
    });
  },

  logoutCustomer(): Promise<{ success: boolean }> {
    return httpClient.request('/auth/logout/', { method: 'POST', authScope: 'customer' });
  },

  loginAdmin(data: CustomerLoginPayload): Promise<{ success?: boolean; token: string; user: UserProfile }> {
    return httpClient.request('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
    });
  },

  getAdminUser(): Promise<UserProfile> {
    return httpClient.request<UserProfile>('/auth/user/', { authScope: 'admin' });
  },

  logoutAdmin(): Promise<{ success: boolean }> {
    return httpClient.request('/auth/logout/', { method: 'POST', authScope: 'admin' });
  },

  getUser(): Promise<UserProfile> {
    return httpClient.request<UserProfile>('/auth/me/');
  },

  getMe(): Promise<UserProfile> {
    return httpClient.request<UserProfile>('/auth/me/');
  },

  updateUser(data: Partial<UserProfile>): Promise<UserProfile> {
    return httpClient.request<UserProfile>('/auth/user/', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  changePassword(data: {
    old_password: string;
    new_password: string;
    confirm_new_password: string;
  }, authScope?: 'customer' | 'seller' | 'admin'): Promise<{ success: boolean; message: string }> {
    return httpClient.request('/auth/password-change/', {
      method: 'POST',
      body: JSON.stringify(data),
      ...(authScope ? { authScope } : {}),
    });
  },

  requestPasswordReset(identifier: string): Promise<{
    success: boolean;
    message: string;
    reset_token?: string;
    uidb64?: string;
  }> {
    return httpClient.request('/auth/password-reset/', {
      method: 'POST',
      body: JSON.stringify({ identifier, email: identifier }),
      skipAuth: true,
    });
  },

  confirmPasswordReset(data: {
    uidb64: string;
    token: string;
    new_password: string;
  }): Promise<{ success: boolean; message: string }> {
    return httpClient.request('/auth/password-reset-confirm/', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
    });
  },

  requestSellerForgotPasswordOtp(identifier: string): Promise<{
    success: boolean;
    message: string;
    masked_email: string;
    expires_in_minutes?: number;
  }> {
    return httpClient.request('/auth/seller/forgot-password/request/', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
      skipAuth: true,
    });
  },

  confirmSellerForgotPasswordOtp(data: {
    identifier: string;
    otp: string;
    new_password: string;
  }): Promise<{ success: boolean; message: string }> {
    return httpClient.request('/auth/seller/forgot-password/confirm/', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
    });
  },

  setupTwoFactor(authScope: 'customer' | 'seller' | 'admin' = 'seller'): Promise<{
    success: boolean;
    two_factor_enabled: boolean;
    secret: string;
    otpauth_uri: string;
  }> {
    return httpClient.request('/auth/2fa/setup/', { method: 'POST', authScope });
  },

  getTwoFactorStatus(authScope: 'customer' | 'seller' | 'admin' = 'seller'): Promise<{
    success: boolean;
    two_factor_enabled: boolean;
    secret: string;
    otpauth_uri: string;
  }> {
    return httpClient.request('/auth/2fa/setup/', { method: 'GET', authScope, bypassCache: true });
  },

  verifyTwoFactor(
    code: string,
    authScope: 'customer' | 'seller' | 'admin' = 'seller'
  ): Promise<{ success: boolean; message: string; two_factor_enabled: boolean }> {
    return httpClient.request('/auth/2fa/verify/', {
      method: 'POST',
      body: JSON.stringify({ code }),
      authScope,
    });
  },

  disableTwoFactor(
    password: string,
    authScope: 'customer' | 'seller' | 'admin' = 'seller'
  ): Promise<{ success: boolean; message: string; two_factor_enabled: boolean }> {
    return httpClient.request('/auth/2fa/disable/', {
      method: 'POST',
      body: JSON.stringify({ password }),
      authScope,
    });
  },

  loginAsSeller(data: SellerLoginPayload): Promise<{ success: boolean; token: string; user: UserProfile; vendor: Vendor }> {
    return httpClient.request('/auth/login-vendor/', {
      method: 'POST',
      body: JSON.stringify(data),
    }, true);
  },

  loginVendor(data: SellerLoginPayload): Promise<{ success: boolean; token: string; user: UserProfile; vendor: Vendor }> {
    return httpClient.request('/auth/login-vendor/', {
      method: 'POST',
      body: JSON.stringify(data),
    }, true);
  },

  loginRider(data: CustomerLoginPayload): Promise<{ success?: boolean; token: string; user: UserProfile }> {
    return httpClient.request('/auth/login-rider/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
