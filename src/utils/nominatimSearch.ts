import { Coordinates } from '../types';

export const NOMINATIM_MIN_QUERY_LENGTH = 3;
export const NOMINATIM_DEBOUNCE_MS = 400;

export interface NominatimAddressDetails {
  road?: string;
  street?: string;
  residential?: string;
  neighbourhood?: string;
  suburb?: string;
  hamlet?: string;
  village?: string;
  town?: string;
  city?: string;
  municipality?: string;
  city_district?: string;
  county?: string;
  district?: string;
  state_district?: string;
  postcode?: string;
  country?: string;
}

export interface NominatimPlaceResult {
  place_id: string | number;
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
  type?: string;
  class?: string;
  address?: NominatimAddressDetails;
}

export interface ParsedNominatimSelection {
  coords: Coordinates;
  primaryName: string;
  streetAddress: string;
  district: string;
  municipality: string;
  postalCode: string;
}

/** Build the Nepal-scoped OpenStreetMap Nominatim search URL. */
export function buildNominatimSearchUrl(query: string): string {
  const normalized = query.trim();
  return `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(normalized)}&countrycodes=np&limit=5&addressdetails=1`;
}

/** Query OpenStreetMap Nominatim for Nepal locations matching >= 3 characters. */
export async function searchNominatimPlaces(
  query: string,
  signal?: AbortSignal
): Promise<NominatimPlaceResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < NOMINATIM_MIN_QUERY_LENGTH) {
    return [];
  }

  const response = await fetch(buildNominatimSearchUrl(trimmed), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en,ne;q=0.9',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Location search failed (${response.status})`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload.filter((item): item is NominatimPlaceResult => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Partial<NominatimPlaceResult>;
    const lat = Number.parseFloat(String(candidate.lat ?? ''));
    const lon = Number.parseFloat(String(candidate.lon ?? ''));
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      typeof candidate.display_name === 'string' &&
      candidate.display_name.trim().length > 0
    );
  });
}

/** Normalize a selected Nominatim result into coordinates and Nepal address fields. */
export function formatNominatimSelection(place: NominatimPlaceResult): ParsedNominatimSelection {
  const lat = Number.parseFloat(place.lat);
  const lng = Number.parseFloat(place.lon);
  const addr = place.address || {};

  const primaryName =
    place.name?.trim() ||
    place.display_name.split(',')[0]?.trim() ||
    addr.road ||
    addr.suburb ||
    'Selected Location';

  const streetPart = addr.road || addr.street || addr.residential || '';
  const areaPart = addr.neighbourhood || addr.suburb || addr.hamlet || addr.village || '';
  const streetSegments = [streetPart || (primaryName !== areaPart ? primaryName : ''), areaPart].filter(
    (part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx
  );
  const fallbackSegments = place.display_name
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);

  const streetAddress =
    (streetSegments.length > 0 ? streetSegments.join(', ') : fallbackSegments.join(', ')) ||
    place.display_name;

  const district = (addr.district || addr.state_district || addr.county || '').trim();
  const municipality = (
    addr.municipality ||
    addr.city ||
    addr.town ||
    addr.village ||
    addr.city_district ||
    ''
  ).trim();
  const postalCode = (addr.postcode || '').trim();

  return {
    coords: { lat, lng },
    primaryName,
    streetAddress,
    district,
    municipality,
    postalCode,
  };
}
