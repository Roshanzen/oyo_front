import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '../config';
import { addressService, vendorService } from '../services';
import { httpClient } from '../services/httpClient';
import { Address, Coordinates, PublicSettings, Vendor } from '../types';
import {
  calculateDynamicDeliveryEta,
  CustomerActiveLocation,
  DynamicDeliveryEtaResult,
  extractCoordinates,
  isValidCoordinatePair,
} from '../utils';
import { createHmrContext } from './createHmrContext';
import { useLanguageContext } from './LanguageContext';
import { useToastContext } from './ToastContext';

export const CUSTOMER_LOCATION_STORAGE_KEY = 'oyopasal_customer_location';

function loadSavedCustomerLocation(): CustomerActiveLocation | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CUSTOMER_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CustomerActiveLocation>;
    if (!parsed || !isValidCoordinatePair({ lat: Number(parsed.lat), lng: Number(parsed.lng) })) {
      return null;
    }
    return {
      label: String(parsed.label || 'Selected Location'),
      address: String(parsed.address || parsed.label || ''),
      lat: Number(parsed.lat),
      lng: Number(parsed.lng),
      source: (parsed.source as CustomerActiveLocation['source']) || 'map',
    };
  } catch {
    return null;
  }
}

function buildAddressFromCustomerLocation(loc: CustomerActiveLocation): Address {
  return {
    id: `addr-${loc.source}`,
    title: loc.label || 'Pinned Location',
    recipient_name: 'Customer',
    phone: '',
    street: loc.address || loc.label,
    area: loc.label || '',
    city: '',
    landmark: loc.source === 'gps' ? 'GPS Location' : 'Delivery Location',
    is_default: true,
    lat: loc.lat,
    lng: loc.lng,
  };
}

export interface LocationContextType {
  addresses: Address[];
  setAddresses: React.Dispatch<React.SetStateAction<Address[]>>;
  currentAddress: Address | null;
  setCurrentAddress: (addr: Address) => void;
  addNewAddress: (addr: Partial<Address>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  updateExistingAddress: (id: string, addr: Partial<Address>) => Promise<void>;
  refreshAddresses: () => Promise<void>;
  activeCustomerLocation: CustomerActiveLocation | null;
  customerCoordinates: Coordinates | null;
  setCustomerLocation: (loc: CustomerActiveLocation) => void;
  clearCustomerLocation: () => void;
  currentCoordinates: Coordinates;
  setCurrentCoordinates: (coords: Coordinates) => void;
  setDeliveryLocationFromMap: (
    coords: Coordinates,
    areaName?: string,
    streetName?: string,
    recipientFallback?: { full_name?: string; phone?: string; city?: string; district?: string; country?: string },
    source?: CustomerActiveLocation['source']
  ) => void;
  getDistanceToVendor: (
    vendorIdOrProduct:
      | string
      | {
          id?: string;
          slug?: string;
          store_slug?: string;
          lat?: number | string | null;
          lng?: number | string | null;
          latitude?: number | string | null;
          longitude?: number | string | null;
          store_latitude?: number | string | null;
          store_longitude?: number | string | null;
          vendor?: { id: string; slug?: string };
        },
    orderSubtotal?: number
  ) => DynamicDeliveryEtaResult;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  vendors: Vendor[];
  publicSettings: PublicSettings | null;
  refreshVendors: () => Promise<void>;
}

const LocationContext = createHmrContext<LocationContextType>('LocationContext');

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguageContext();
  const { showToast } = useToastContext();

  const [initialLocation] = useState<CustomerActiveLocation | null>(() => loadSavedCustomerLocation());
  const [activeCustomerLocation, setActiveCustomerLocationState] = useState<CustomerActiveLocation | null>(
    initialLocation
  );
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [currentAddress, setCurrentAddressState] = useState<Address | null>(() =>
    initialLocation ? buildAddressFromCustomerLocation(initialLocation) : null
  );
  const [currentCoordinates, setCurrentCoordinates] = useState<Coordinates>(() =>
    initialLocation
      ? { lat: initialLocation.lat, lng: initialLocation.lng }
      : {
          lat: APP_CONFIG.DEFAULT_COORDINATES.lat,
          lng: APP_CONFIG.DEFAULT_COORDINATES.lng,
        }
  );
  const [locationModalOpen, setLocationModalOpen] = useState<boolean>(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [publicSettings, setPublicSettings] = useState<PublicSettings | null>(null);

  const customerCoordinates = useMemo<Coordinates | null>(() => {
    if (!activeCustomerLocation) return null;
    return { lat: activeCustomerLocation.lat, lng: activeCustomerLocation.lng };
  }, [activeCustomerLocation?.lat, activeCustomerLocation?.lng]);

  const setCustomerLocation = useCallback((loc: CustomerActiveLocation) => {
    if (!isValidCoordinatePair({ lat: loc.lat, lng: loc.lng })) return;
    setActiveCustomerLocationState(loc);
    setCurrentCoordinates({ lat: loc.lat, lng: loc.lng });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CUSTOMER_LOCATION_STORAGE_KEY, JSON.stringify(loc));
      } catch {
        // Ignore storage quota issues
      }
    }
  }, []);

  const clearCustomerLocation = useCallback(() => {
    setActiveCustomerLocationState(null);
    setCurrentAddressState(null);
    setCurrentCoordinates({
      lat: APP_CONFIG.DEFAULT_COORDINATES.lat,
      lng: APP_CONFIG.DEFAULT_COORDINATES.lng,
    });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(CUSTOMER_LOCATION_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const setCurrentAddress = useCallback(
    (addr: Address) => {
      setCurrentAddressState(addr);
      const coords = extractCoordinates(addr);
      if (coords) {
        const label = addr.area || addr.title || addr.city || 'Saved Location';
        const fullAddr = [addr.street, addr.area, addr.city].filter(Boolean).join(', ');
        setCustomerLocation({
          label,
          address: fullAddr || label,
          lat: coords.lat,
          lng: coords.lng,
          source: 'saved',
        });
      }
    },
    [setCustomerLocation]
  );

  const refreshAddresses = useCallback(async () => {
    if (!httpClient.getToken()) {
      setAddresses([]);
      return;
    }
    try {
      const resp = await addressService.getAddresses();
      const list = Array.isArray(resp?.results) ? resp.results : Array.isArray(resp) ? (resp as Address[]) : [];
      setAddresses(list);
      if (list.length > 0 && !loadSavedCustomerLocation()) {
        const defaultAddr = list.find((a) => a.is_default) || list[0];
        setCurrentAddressState(defaultAddr);
        const coords = extractCoordinates(defaultAddr);
        if (coords) {
          const label = defaultAddr.area || defaultAddr.title || defaultAddr.city || 'Saved Location';
          const fullAddr = [defaultAddr.street, defaultAddr.area, defaultAddr.city].filter(Boolean).join(', ');
          setCustomerLocation({
            label,
            address: fullAddr || label,
            lat: coords.lat,
            lng: coords.lng,
            source: 'saved',
          });
        }
      }
    } catch {
      // Unauthenticated guests or expired sessions receive empty address list
      setAddresses([]);
    }
  }, [setCustomerLocation]);

  const refreshVendors = useCallback(async () => {
    try {
      const [vResult, settingsResult] = await Promise.allSettled([
        vendorService.getVendors(undefined, customerCoordinates),
        vendorService.getPublicSettings(),
      ]);
      if (vResult.status === 'fulfilled') {
        setVendors(Array.isArray(vResult.value?.results) ? vResult.value.results : []);
      }
      if (settingsResult.status === 'fulfilled') {
        setPublicSettings(settingsResult.value);
      }
    } catch (err) {
      console.error('Failed to load vendors/settings:', err);
    }
  }, [customerCoordinates?.lat, customerCoordinates?.lng]);

  useEffect(() => {
    refreshAddresses();
    refreshVendors();
  }, [refreshAddresses, refreshVendors]);

  const addNewAddress = useCallback(
    async (addr: Partial<Address>) => {
      try {
        const created = await addressService.createAddress(addr);
        setAddresses((prev) => [...prev, created]);
        if (created.is_default || !currentAddress) {
          setCurrentAddress(created);
        }
        showToast(t('toast.addressSaved'), 'success');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Could not save address';
        showToast(msg, 'error');
        throw err;
      }
    },
    [currentAddress, setCurrentAddress, showToast, t]
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      try {
        await addressService.deleteAddress(id);
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        if (currentAddress?.id === id) {
          const remaining = addresses.filter((a) => a.id !== id);
          if (remaining.length > 0) {
            setCurrentAddress(remaining[0]);
          } else {
            setCurrentAddressState(null);
          }
        }
        showToast('Address deleted successfully', 'success');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Could not delete address';
        showToast(msg, 'error');
        throw err;
      }
    },
    [addresses, currentAddress?.id, setCurrentAddress, showToast]
  );

  const updateExistingAddress = useCallback(
    async (id: string, addr: Partial<Address>) => {
      try {
        const updated = await addressService.updateAddress(id, addr);
        setAddresses((prev) => prev.map((a) => (a.id === id ? updated : a)));
        if (currentAddress?.id === id) {
          setCurrentAddress(updated);
        }
        showToast('Address updated successfully', 'success');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Could not update address';
        showToast(msg, 'error');
        throw err;
      }
    },
    [currentAddress?.id, setCurrentAddress, showToast]
  );

  const getDistanceToVendor = useCallback(
    (
      vendorIdOrProduct:
        | string
        | {
            id?: string;
            slug?: string;
            store_slug?: string;
            vendor_slug?: string;
            vendor_id?: string;
            store_id?: string;
            lat?: number | string | null;
            lng?: number | string | null;
            latitude?: number | string | null;
            longitude?: number | string | null;
            store_latitude?: number | string | null;
            store_longitude?: number | string | null;
            vendor?: { id: string; slug?: string };
          },
      orderSubtotal = 0
    ): DynamicDeliveryEtaResult => {
      const candidateIds = new Set<string>();
      let inlineCoords: Coordinates | null = null;
      if (typeof vendorIdOrProduct === 'string') {
        if (vendorIdOrProduct) candidateIds.add(vendorIdOrProduct);
      } else if (vendorIdOrProduct && typeof vendorIdOrProduct === 'object') {
        if (vendorIdOrProduct.vendor && typeof vendorIdOrProduct.vendor === 'object') {
          if (vendorIdOrProduct.vendor.slug) candidateIds.add(vendorIdOrProduct.vendor.slug);
          if (vendorIdOrProduct.vendor.id) candidateIds.add(vendorIdOrProduct.vendor.id);
        }
        for (const c of [
          vendorIdOrProduct.vendor_slug,
          vendorIdOrProduct.vendor_id,
          vendorIdOrProduct.store_slug,
          vendorIdOrProduct.store_id,
          vendorIdOrProduct.slug,
          vendorIdOrProduct.id,
        ]) {
          if (c) candidateIds.add(c);
        }
        const rawLat =
          vendorIdOrProduct.store_latitude ??
          vendorIdOrProduct.latitude ??
          vendorIdOrProduct.lat;
        const rawLng =
          vendorIdOrProduct.store_longitude ??
          vendorIdOrProduct.longitude ??
          vendorIdOrProduct.lng;
        inlineCoords = extractCoordinates({ lat: rawLat, lng: rawLng });
      }

      const vendorRow = vendors.find(
        (v) => candidateIds.has(v.id) || (Boolean(v.slug) && candidateIds.has(v.slug!))
      );
      const vendorCoords = vendorRow ? extractCoordinates(vendorRow) : null;
      const storeCoords = inlineCoords ?? vendorCoords;
      // Do not substitute a hardcoded default city center when the shopper has not selected a location
      const effectiveCustomerCoords = customerCoordinates;

      return calculateDynamicDeliveryEta({
        customerCoords: effectiveCustomerCoords,
        storeCoords,
        orderSubtotal,
      });
    },
    [customerCoordinates, vendors]
  );

  const setDeliveryLocationFromMap = useCallback(
    (
      coords: Coordinates,
      areaName?: string,
      streetName?: string,
      recipientFallback?: { full_name?: string; phone?: string; city?: string; district?: string; country?: string },
      source: CustomerActiveLocation['source'] = 'map'
    ) => {
      const computedArea = areaName || '';
      const computedStreet = streetName || `Pin (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`;
      const detectedCity = recipientFallback?.city || recipientFallback?.district || (computedArea && !computedArea.includes('(') ? computedArea : '');
      const mappedAddress: Address = {
        id: `addr-${source}-${Date.now()}`,
        title: computedArea || 'Pinned Location',
        recipient_name: recipientFallback?.full_name || 'Guest Customer',
        phone: recipientFallback?.phone || '',
        street: computedStreet,
        area: computedArea,
        city: detectedCity,
        landmark: source === 'gps' ? 'GPS Location' : 'Selected via Map Pin',
        is_default: true,
        lat: coords.lat,
        lng: coords.lng,
      };
      setCurrentAddressState(mappedAddress);
      setCustomerLocation({
        label: computedArea || detectedCity || 'Pinned Location',
        address: computedStreet,
        lat: coords.lat,
        lng: coords.lng,
        source,
      });
      showToast(t('toast.locationSet', { area: computedArea || 'Selected Location' }), 'success');
    },
    [setCustomerLocation, showToast, t]
  );

  return (
    <LocationContext.Provider
      value={{
        addresses,
        setAddresses,
        currentAddress,
        setCurrentAddress,
        addNewAddress,
        deleteAddress,
        updateExistingAddress,
        refreshAddresses,
        activeCustomerLocation,
        customerCoordinates,
        setCustomerLocation,
        clearCustomerLocation,
        currentCoordinates,
        setCurrentCoordinates,
        setDeliveryLocationFromMap,
        getDistanceToVendor,
        locationModalOpen,
        setLocationModalOpen,
        vendors,
        publicSettings,
        refreshVendors,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext(): LocationContextType {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within a LocationProvider');
  return ctx;
}
