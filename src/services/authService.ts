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
  }): Promise<{ success: boolean; message: string }> {
    return httpClient.request('/auth/password-change/', {
      method: 'POST',
      body: JSON.stringify(data),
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
