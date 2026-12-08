import { Address, DeliveryZoneItem } from '../types';
import { normalizePaginatedResponse } from '../utils/safeArray';
import { httpClient } from './httpClient';

export const addressService = {
  async getAddresses(): Promise<{ count: number; results: Address[] }> {
    const res = await httpClient.request<unknown>('/account/addresses/');
    return normalizePaginatedResponse<Address>(res);
  },

  createAddress(address: Partial<Address>): Promise<Address> {
    return httpClient.request<Address>('/account/addresses/', {
      method: 'POST',
      body: JSON.stringify(address),
    });
  },

  updateAddress(id: string, address: Partial<Address>): Promise<Address> {
    return httpClient.request<Address>(`/account/addresses/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(address),
    });
  },

  deleteAddress(id: string): Promise<{ success: boolean }> {
    return httpClient.request(`/account/addresses/${id}/`, {
      method: 'DELETE',
    });
  },

  setDefaultAddress(id: string, type: 'shipping' | 'billing' = 'shipping'): Promise<{ success: boolean; message: string }> {
    return httpClient.request(`/account/addresses/${id}/set-default/`, {
      method: 'POST',
      body: JSON.stringify({ type }),
    });
  },

  async getZones(): Promise<{ count: number; results: DeliveryZoneItem[] }> {
    const res = await httpClient.request<unknown>('/zones/');
    return normalizePaginatedResponse<DeliveryZoneItem>(res);
  },
};
