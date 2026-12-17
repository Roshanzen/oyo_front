import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context';
import {
  calculateDynamicDeliveryEta,
  extractCoordinates,
  formatCoordinates,
  isValidNepalMobile,
  normalizeNepalPhone,
} from '../../utils';
import { addressService } from '../../services';
import { geocodingService, GeocodedAddress, GeocodedSearchResult } from '../../services/geocodingService';
import { useNativeGeolocation } from '../../hooks/useNativeGeolocation';
import { LeafletLocationPicker } from '../common/LeafletLocationPicker';
import { Address, Coordinates, DeliveryZoneItem } from '../../types';
import {
  X,
  MapPin,
  Check,
  Plus,
  Home,
  Briefcase,
  Compass,
  CheckCircle2,
  Crosshair,
  AlertCircle,
  RefreshCw,
  Edit3,
  Trash2,
  Loader2,
  Search,
} from 'lucide-react';

export default function LocationModal() {
  const NEPAL_CITIES: Array<{ name: string; lat: number; lng: number }> = [
    { name: 'Kathmandu', lat: 27.7172, lng: 85.324 },
    { name: 'Lalitpur', lat: 27.6644, lng: 85.3188 },
    { name: 'Bhaktapur', lat: 27.671, lng: 85.4298 },
    { name: 'Pokhara', lat: 28.2096, lng: 83.9856 },
    { name: 'Biratnagar', lat: 26.4525, lng: 87.2718 },
    { name: 'Birgunj', lat: 27.0104, lng: 84.8777 },
    { name: 'Butwal', lat: 27.7006, lng: 83.4484 },
    { name: 'Dharan', lat: 26.8065, lng: 87.2846 },
  ];

  const {
    locationModalOpen,
    setLocationModalOpen,
    addresses,
    currentAddress,
    activeCustomerLocation,
    setCurrentAddress,
    currentCoordinates,
    setDeliveryLocationFromMap,
    addNewAddress,
    deleteAddress,
    vendors,
    showToast,
    t,
    language,
    user,
  } = useApp();

  const safeAddresses = Array.isArray(addresses) ? addresses : [];
  const safeVendors = Array.isArray(vendors) ? vendors : [];

  const [activeTab, setActiveTab] = useState<'map' | 'saved' | 'manual'>('map');
  const [pickedCoords, setPickedCoords] = useState<Coordinates | null>(() => {
    return extractCoordinates(activeCustomerLocation) ?? extractCoordinates(currentAddress) ?? null;
  });
  const [pickedAreaName, setPickedAreaName] = useState<string>(
    activeCustomerLocation?.label || currentAddress?.area || ''
  );
  const [pickedSource, setPickedSource] = useState<'gps' | 'map' | 'area'>('map');
  const [geocodedAddress, setGeocodedAddress] = useState<GeocodedAddress | null>(null);
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);

  // Address Search and Suggestions State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodedSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  // Delivery Zones
  const [zones, setZones] = useState<DeliveryZoneItem[]>([]);
  const [zonesLoading, setZonesLoading] = useState(false);
  const [zonesError, setZonesError] = useState<string | null>(null);

  const safeZones = Array.isArray(zones) ? zones : []; // safeZones.length === 0 safe array normalization

  // Native Geolocation
  const {
    locating: gpsLoading,
    error: gpsError,
    detectLocation,
    clearError: clearGpsError,
  } = useNativeGeolocation();

  // Manual Form State
  const [title, setTitle] = useState<'Home' | 'Office' | 'Other'>('Home');
  const [recipientName, setRecipientName] = useState(user?.full_name || '');
  const [recipientPhone, setRecipientPhone] = useState(() => {
    return normalizeNepalPhone(user?.phone || (user as any)?.phone_number) || '';
  });

  useEffect(() => {
    if (locationModalOpen && user) {
      if (!recipientName.trim() && user.full_name) {
        setRecipientName(user.full_name);
      }
      const userPhone = normalizeNepalPhone(user.phone || (user as any).phone_number);
      if (!recipientPhone.trim() && userPhone) {
        setRecipientPhone(userPhone);
      }
    }
  }, [locationModalOpen, user]);
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [landmark, setLandmark] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // AbortController for debouncing reverse geocode
  const geocodeAbortRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadZones = useCallback(async () => {
    setZonesLoading(true);
    setZonesError(null);
    try {
      const res = await addressService.getZones();
      const list = Array.isArray(res?.results) ? res.results : (Array.isArray(res) ? (res as DeliveryZoneItem[]) : []);
      setZones(list);
    } catch (err: unknown) {
      setZonesError(err instanceof Error ? err.message : 'Could not load delivery zones');
      setZones([]);
    } finally {
      setZonesLoading(false);
    }
  }, []);

  // Perform reverse geocode with debouncing
  const performReverseGeocode = useCallback((coordsInput: unknown) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    if (geocodeAbortRef.current) {
      geocodeAbortRef.current.abort();
    }

    const coords = extractCoordinates(coordsInput);
    if (!coords) {
      setGeocodedAddress(null);
      setIsGeocoding(false);
      return;
    }

    setIsGeocoding(true);
    debounceTimerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      geocodeAbortRef.current = controller;
      try {
        const result = await geocodingService.reverseGeocode(coords.lat, coords.lng, {
          signal: controller.signal,
        });
        setGeocodedAddress(result);
        setPickedAreaName(result.shortLabel || `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
        // Pre-fill manual form fields if empty or unmodified
        if (result.street) setStreet(result.street);
        if (result.area) setArea(result.area);
        if (result.city) setCity(result.city);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        // Fallback area label
        setPickedAreaName(`Location (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
      } finally {
        setIsGeocoding(false);
      }
    }, 450);
  }, []);

  // Address search query handler
  const handleSearchQueryChange = (q: string) => {
    setSearchQuery(q);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    if (searchAbortRef.current) searchAbortRef.current.abort();

    const query = q.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(false);
      setShowSuggestions(false);
      return;
    }

    setIsSearching(true);
    setShowSuggestions(true);
    searchDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      searchAbortRef.current = controller;
      try {
        const results = await geocodingService.searchAddress(query, { signal: controller.signal });
        const list = Array.isArray(results) ? results : [];
        setSearchResults(list);
        setHasSearched(true);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setSearchResults([]);
        setHasSearched(true);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  };

  // Select an address suggestion from search (preview until user confirms)
  const handleSelectSearchResult = (result: GeocodedSearchResult) => {
    const coords = extractCoordinates(result);
    if (coords) {
      const areaLabel = result.area || result.name || result.city || 'Selected Location';
      setPickedCoords(coords);
      setPickedAreaName(areaLabel);
      setPickedSource('map');
      if (result.street) setStreet(result.street);
      if (result.area) setArea(result.area);
      if (result.city) setCity(result.city);
      setShowSuggestions(false);
      setSearchQuery(result.formattedAddress);
      clearGpsError();
      performReverseGeocode(coords);
    }
  };

  // Sync coords when modal opens without silently overwriting saved location
  useEffect(() => {
    if (locationModalOpen) {
      loadZones();
      const resolved =
        extractCoordinates(activeCustomerLocation) ??
        extractCoordinates(currentAddress) ??
        null;
      setPickedCoords(resolved);
      if (activeCustomerLocation?.label) {
        setPickedAreaName(activeCustomerLocation.label);
      } else if (currentAddress?.area) {
        setPickedAreaName(currentAddress.area);
      } else {
        setPickedAreaName('Tap map, search, or use GPS');
      }
      if (currentAddress?.area) {
        setArea(currentAddress.area);
      }
      if (currentAddress?.street) {
        setStreet(currentAddress.street);
      }
      if (currentAddress?.city) {
        setCity(currentAddress.city);
      }
      if (user?.full_name && !recipientName) {
        setRecipientName(user.full_name ?? '');
      }
      if (user?.phone && !recipientPhone) {
        setRecipientPhone(user.phone ?? '');
      }
      if (resolved) {
        performReverseGeocode(resolved);
      }
    }
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (geocodeAbortRef.current) geocodeAbortRef.current.abort();
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      if (searchAbortRef.current) searchAbortRef.current.abort();
    };
  }, [locationModalOpen, activeCustomerLocation, currentAddress, loadZones, performReverseGeocode, user]);

  // Handle marker move or map click from LeafletLocationPicker (preview until Confirm)
  const handleCoordsChange = (newCoords: Coordinates) => {
    const valid = extractCoordinates(newCoords);
    if (valid) {
      setPickedCoords(valid);
      setPickedSource('map');
      clearGpsError();
      performReverseGeocode(valid);
    }
  };

  // Handle Use Current Location (Browser GPS) — resolve readable address and let user Confirm
  const handleUseGPS = async () => {
    clearGpsError();
    try {
      const userCoords = await detectLocation();
      const valid = extractCoordinates(userCoords);
      if (valid) {
        setPickedCoords(valid);
        setPickedSource('gps');
        setPickedAreaName('Detected GPS location — click Confirm to apply');
        performReverseGeocode(valid);
        showToast('GPS coordinates detected. Click Confirm to apply your location.', 'info');
      }
    } catch {
      // Error message is stored in gpsError from useNativeGeolocation
    }
  };

  // Select zone button (preview until Confirm)
  const handleSelectZone = (zone: DeliveryZoneItem) => {
    const coords = extractCoordinates({ lat: zone.center_lat, lng: zone.center_lng });
    if (coords) {
      const zoneLabel = `${zone.name}, ${zone.city}`;
      setPickedCoords(coords);
      setPickedAreaName(zoneLabel);
      setPickedSource('area');
      setArea(zone.name);
      setCity(zone.city);
      clearGpsError();
      performReverseGeocode(coords);
    }
  };

  // Confirm map location (explicitly commit without silent overwrite)
  const handleConfirmMapLocation = () => {
    const coords = extractCoordinates(pickedCoords);
    if (!coords) {
      showToast('Please search, tap the map, or use GPS to select a location first.', 'info');
      return;
    }
    const cleanLabel =
      pickedAreaName && !pickedAreaName.includes('Tap map')
        ? pickedAreaName.replace(' — click Confirm to apply', '')
        : geocodedAddress?.shortLabel || `Pin (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`;
    const finalStreet = geocodedAddress?.street || `Pin (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`;
    setDeliveryLocationFromMap(
      coords,
      cleanLabel,
      finalStreet,
      {
        full_name: user?.full_name,
        phone: user?.phone,
        city: geocodedAddress?.city || geocodedAddress?.district,
        district: geocodedAddress?.district,
        country: geocodedAddress?.country,
      },
      pickedSource
    );
    showToast(`Delivery location set to ${cleanLabel}`, 'success');
    setLocationModalOpen(false);
  };

  // Select a saved address without overwriting with incomplete geocoding
  const handleSelectSavedAddress = (addr: Address) => {
    setCurrentAddress(addr);
    showToast(t('toast.locationSet', { area: addr.area || addr.city || addr.title || 'Saved Location' }), 'success');
    setLocationModalOpen(false);
  };

  // Delete a saved address
  const handleDeleteAddress = async (e: React.MouseEvent, addrId: string) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to remove this delivery address?')) return;
    setDeletingId(addrId);
    try {
      await deleteAddress(addrId);
    } catch {
      // Toast already shown in context
    } finally {
      setDeletingId(null);
    }
  };

  // Save manual address form
  const handleSaveManualAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim() || !area.trim()) return;

    const cleanPhone = normalizeNepalPhone(recipientPhone);
    if (!cleanPhone || !isValidNepalMobile(recipientPhone)) {
      showToast('Please enter a valid 10-digit Nepal mobile number (98XXXXXXXX or 97XXXXXXXX).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const coords = extractCoordinates(pickedCoords);
      await addNewAddress({
        title,
        recipient_name: recipientName.trim() || user?.full_name || 'Customer',
        phone: cleanPhone,
        street: street.trim(),
        area: area.trim(),
        city: city.trim(),
        landmark: landmark.trim(),
        is_default: safeAddresses.length === 0,
        lat: coords ? coords.lat : undefined,
        lng: coords ? coords.lng : undefined,
        latitude: coords ? coords.lat : undefined,
        longitude: coords ? coords.lng : undefined,
      });
      setLocationModalOpen(false);
    } catch (err) {
      console.error('Save address error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 select-none">
          {/* Backdrop with Fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLocationModalOpen(false)}
            className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/75 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Container with Spring Scale */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="customer-shell relative w-full max-w-2xl bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden z-10"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-[#0F172A] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display">
                    {t('loc.title')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {t('loc.subtitle')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setLocationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close location modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-slate-100 dark:border-slate-800 px-4 pt-2 gap-2 bg-slate-100 dark:bg-slate-800/90 shrink-0 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab('map')}
                className={`flex items-center gap-1.5 py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'map'
                  ? 'border-emerald-600 text-emerald-800 dark:text-emerald-300 bg-white dark:bg-[#0F172A] rounded-t-xl shadow-2xs'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:dark:text-white dark:hover:text-slate-100'
                  }`}
              >
                <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t('loc.tabMap')}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className={`flex items-center gap-1.5 py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'saved'
                  ? 'border-emerald-600 text-emerald-800 dark:text-emerald-300 bg-white dark:bg-[#0F172A] rounded-t-xl shadow-2xs'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:dark:text-white dark:hover:text-slate-100'
                  }`}
              >
                <Home className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                <span>{t('loc.tabSaved', { count: safeAddresses.length })}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`flex items-center gap-1.5 py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'manual'
                  ? 'border-emerald-600 text-emerald-800 dark:text-emerald-300 bg-white dark:bg-[#0F172A] rounded-t-xl shadow-2xs'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:dark:text-white dark:hover:text-slate-100'
                  }`}
              >
                <Plus className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                <span>{t('loc.tabManual')}</span>
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto">
              {/* TAB 1: INTERACTIVE LEAFLET / OPENSTREETMAP PICKER */}
              {activeTab === 'map' && (
                <div className="flex flex-col">
                  {/* GPS Permission / Service Warning Banner */}
                  {gpsError && (
                    <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex items-start justify-between gap-3 text-xs text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">{gpsError}</p>
                          <p className="text-amber-600 mt-0.5">
                            You can tap anywhere on the OpenStreetMap below to place your delivery pin.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearGpsError}
                        className="text-amber-600 hover:text-amber-900 font-bold shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Map Action Toolbar */}
                  <div className="p-3 bg-white flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:bg-[#111827] dark:border-slate-800">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 min-w-0 dark:text-slate-200">
                      <span className={`w-2 h-2 rounded-full ${isGeocoding ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
                      <span className="truncate max-w-[160px] sm:max-w-[220px] font-bold">
                        {isGeocoding ? 'Detecting address...' : pickedAreaName}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {/* Optional Cities Selector */}
                      <select
                        aria-label="Cities (Optional)"
                        data-testid="location-cities-select"
                        value={NEPAL_CITIES.some((c) => c.name.toLowerCase() === (city || '').trim().toLowerCase()) ? NEPAL_CITIES.find((c) => c.name.toLowerCase() === (city || '').trim().toLowerCase())?.name : ''}
                        onChange={(e) => {
                          const chosen = NEPAL_CITIES.find((c) => c.name === e.target.value);
                          if (!chosen) return;
                          const next = { lat: chosen.lat, lng: chosen.lng };
                          setCity(chosen.name);
                          setArea(chosen.name);
                          setPickedCoords(next);
                          setPickedSource('area');
                          setPickedAreaName(chosen.name);
                          clearGpsError();
                          performReverseGeocode(next);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700"
                      >
                        <option value="">Cities (Optional)</option>
                        {NEPAL_CITIES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={handleUseGPS}
                        disabled={gpsLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors cursor-pointer shrink-0 disabled:opacity-50 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70"
                        title="Detect location using device GPS"
                      >
                        {gpsLoading ? (
                          <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                        ) : (
                          <Crosshair className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        <span>{gpsLoading ? t('loc.locating') : t('loc.useGps')}</span>
                      </button>

                      {/* Confirm directly beside Use My GPS */}
                      <button
                        type="button"
                        onClick={handleConfirmMapLocation}
                        data-testid="location-gps-confirm-btn"
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-colors cursor-pointer shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                        <span>Confirm</span>
                      </button>
                    </div>
                  </div>

                  {/* Address Search & Suggestion Bar */}
                  <div className="relative p-2.5 bg-slate-50 border-b border-slate-100 z-30 dark:bg-slate-800/70 dark:border-slate-800">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleSearchQueryChange(e.target.value)}
                        onFocus={() => {
                          if (searchResults.length > 0) setShowSuggestions(true);
                        }}
                        placeholder="Search area, neighborhood, tole, or landmark..."
                        className="w-full pl-9 pr-8 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-[#111827] dark:focus:bg-slate-900"
                      />
                      {isSearching ? (
                        <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin absolute right-2.5 top-2.5" />
                      ) : searchQuery ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setSearchResults([]);
                            setShowSuggestions(false);
                            setHasSearched(false);
                          }}
                          className="w-4 h-4 text-slate-400 hover:text-slate-600 absolute right-2.5 top-2.5 cursor-pointer dark:hover:text-slate-200"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>

                    {/* Suggestions Dropdown */}
                    {showSuggestions && (
                      <div className="absolute left-2.5 right-2.5 top-full mt-1 bg-white rounded-xl shadow-xl border border-slate-200 max-h-52 overflow-y-auto z-50 divide-y divide-slate-100 dark:bg-[#111827] dark:border-slate-800 dark:divide-slate-800">
                        {searchResults.length > 0 ? (
                          searchResults.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectSearchResult(item)}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 transition-colors flex items-start gap-2 cursor-pointer dark:hover:bg-slate-800"
                            >
                              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-slate-900 truncate dark:text-slate-100">{item.name}</p>
                                <p className="text-[11px] text-slate-500 truncate dark:text-slate-400">{item.formattedAddress}</p>
                              </div>
                            </button>
                          ))
                        ) : hasSearched && !isSearching ? (
                          <div className="p-3 text-center text-xs text-slate-500 dark:text-slate-400">
                            No address suggestions found. Tap anywhere on the map to pin your location.
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>

                  {/* Interactive Leaflet OpenStreetMap Container */}
                  <div className="h-64 sm:h-80 w-full relative bg-slate-100 dark:bg-slate-800">
                    <LeafletLocationPicker
                      coords={pickedCoords}
                      onChangeCoords={handleCoordsChange}
                      vendors={safeVendors}
                      zones={safeZones}
                      className="w-full h-full"
                    />

                    {/* Drag Hint Overlay */}
                    <div className="absolute top-2.5 left-2.5 z-400 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xs text-xs font-medium text-slate-600 dark:text-slate-200 pointer-events-none flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t('loc.dragHint')}</span>
                    </div>
                  </div>

                  {/* Reverse-Geocoded Address Details Card */}
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-900/95 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                        Selected Delivery Location
                      </span>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                        {geocodedAddress?.formattedAddress || pickedAreaName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Coords: {formatCoordinates(pickedCoords)}
                        {geocodedAddress?.postalCode ? ` · Postcode: ${geocodedAddress.postalCode}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('manual')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 cursor-pointer shrink-0 transition-colors"
                      title="Edit street, house number, or landmark"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Details</span>
                    </button>
                  </div>

                  {/* Real-time Distance preview to nearest local marts */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/95 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {t('loc.calcDistance')}
                      </span>
                      <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded">
                        {t('loc.expressAvail')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {safeVendors.slice(0, 4).map((vendor) => {
                        const vCoords = extractCoordinates(vendor);
                        const userCoords = extractCoordinates(pickedCoords);
                        const hubEta = calculateDynamicDeliveryEta({
                          customerCoords: userCoords,
                          storeCoords: vCoords,
                        });
                        return (
                          <div
                            key={vendor.id}
                            className="p-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
                          >
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate" title={vendor.name}>
                              {vendor.name}
                            </span>
                            <div className="flex items-center justify-between gap-1 mt-1 pt-1 border-t border-slate-200/60 dark:border-slate-800 text-[11px] tabular-nums">
                              <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                                {hubEta.hasStoreLocation && hubEta.hasCustomerLocation ? hubEta.distanceLabel : '—'}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400 truncate">
                                {hubEta.hasStoreLocation && hubEta.hasCustomerLocation ? hubEta.etaLabel : '—'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Primary Confirmation Button */}
                    <button
                      type="button"
                      onClick={handleConfirmMapLocation}
                      className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                    >
                      <CheckCircle2 className="w-5 h-5 text-white" />
                      <span>{t('loc.deliverTo', { area: pickedAreaName })}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: SAVED ADDRESSES */}
              {activeTab === 'saved' && (
                <div className="p-4 space-y-3">
                  <span className="text-xs font-bold text-slate-400 block mb-2">
                    {t('loc.savedTitle')}
                  </span>

                  {safeAddresses.length === 0 ? (
                    <div className="py-12 text-center bg-slate-50 rounded-2xl border border-slate-200 p-6 space-y-2 dark:bg-slate-800/70 dark:border-slate-800">
                      <Home className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No saved addresses yet</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Save your home, office, or favorite delivery locations for quick 1-click checkout.</p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('map')}
                        className="mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>Pick Location on Map</span>
                      </button>
                    </div>
                  ) : (
                    safeAddresses.map((addr) => {
                      const isSelected = currentAddress?.id === addr.id;
                      const IconComp = addr.title.toLowerCase().includes('office') ? Briefcase : Home;

                      return (
                        <div
                          key={addr.id}
                          onClick={() => handleSelectSavedAddress(addr)}
                          className={`group flex items-start justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${isSelected
                            ? 'bg-emerald-50/70 border-emerald-500 shadow-2xs dark:bg-emerald-950/60'
                            : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-[#111827] dark:border-slate-800'
                            }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                }`}
                            >
                              <IconComp className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                                  {addr.title}
                                </span>
                                {addr.is_default && (
                                  <span className="text-xs bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded font-semibold dark:bg-slate-700 dark:text-slate-200">
                                    {t('common.default')}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-600 mt-0.5 truncate dark:text-slate-400">
                                {addr.street}, {addr.area}, {addr.city}
                              </p>
                              {addr.landmark && (
                                <p className="text-xs text-slate-400 mt-0.5">
                                  {t('checkout.landmarkLabel', { landmark: addr.landmark })}
                                </p>
                              )}
                              <p className="text-[11px] text-slate-400 mt-1">
                                {addr.recipient_name} · {addr.phone}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 ml-2 shrink-0">
                            {isSelected && (
                              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                                <Check className="w-3.5 h-3.5 stroke-3" />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={(e) => handleDeleteAddress(e, addr.id)}
                              disabled={deletingId === addr.id}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer dark:hover:bg-rose-950/50"
                              title="Delete address"
                              aria-label="Delete address"
                            >
                              {deletingId === addr.id ? (
                                <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('map')}
                    className="w-full mt-3 py-2.5 px-4 rounded-xl border border-dashed border-emerald-500 bg-emerald-50/40 text-emerald-700 font-bold text-xs hover:bg-emerald-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer dark:bg-emerald-950/60 dark:hover:bg-emerald-950/50 dark:text-emerald-400"
                  >
                    <Compass className="w-4 h-4" />
                    <span>{t('loc.pickNewOnMap')}</span>
                  </button>
                </div>
              )}

              {/* TAB 3: MANUAL ADDRESS FORM */}
              {activeTab === 'manual' && (
                <form onSubmit={handleSaveManualAddress} className="p-5 space-y-4">
                  {/* Address Label Buttons */}
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1.5 dark:text-slate-400">
                      {t('loc.addressLabel')}
                    </label>
                    <div className="flex gap-2">
                      {[
                        { value: 'Home', label: t('loc.labelHome') },
                        { value: 'Office', label: t('loc.labelOffice') },
                        { value: 'Other', label: t('loc.labelOther') },
                      ].map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setTitle(item.value as 'Home' | 'Office' | 'Other')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${title === item.value
                            ? 'bg-white text-slate-900 dark:bg-[#111827] dark:text-slate-100'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                            }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recipient Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1 dark:text-slate-400">
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        required
                        value={recipientName ?? ''}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="e.g. Ram Bahadur"
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1 dark:text-slate-400">
                        Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={recipientPhone ?? ''}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="e.g. 9801234567"
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>

                  {/* Street & Area */}
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1 dark:text-slate-400">
                      {t('loc.streetLabel')}
                    </label>
                    <input
                      type="text"
                      required
                      value={street ?? ''}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="e.g. House #28, Maitidevi Road"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1 dark:text-slate-400">
                        {t('loc.areaLabel')}
                      </label>
                      <input
                        type="text"
                        required
                        value={area ?? ''}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="e.g. New Baneshwor"
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1 dark:text-slate-400">
                        City / Municipality (Optional Cities List)
                      </label>
                      <input
                        type="text"
                        list="location-cities-datalist"
                        required
                        value={city ?? ''}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Kathmandu"
                        className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                      />
                      <datalist id="location-cities-datalist">
                        {NEPAL_CITIES.map((c) => (
                          <option key={c.name} value={c.name} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  {/* Landmark */}
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1 dark:text-slate-400">
                      {t('loc.landmarkInputLabel')}
                    </label>
                    <input
                      type="text"
                      value={landmark ?? ''}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Opposite Standard Chartered Bank, near Seto Pul"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                    />
                  </div>

                  {/* Coordinates Reference */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-400 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        Pin: {formatCoordinates(pickedCoords)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('map')}
                      className="text-emerald-700 font-bold hover:underline cursor-pointer dark:text-emerald-400"
                    >
                      Adjust on map
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('map')}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer transition-colors dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-800"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !street.trim() || !area.trim()}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t('loc.saving')}</span>
                        </>
                      ) : (
                        <span>{t('loc.saveDeliverHere')}</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
