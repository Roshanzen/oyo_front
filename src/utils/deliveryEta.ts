import { calculateDistanceInKm, Coordinates } from './distance';

export const ROAD_ROUTING_MULTIPLIER = 1.32;
export const BASE_PREP_MINS = 10;
export const AVG_RIDER_SPEED_KMH = 22;
export const ETA_WINDOW_SPREAD_MINS = 8;

export type CustomerLocationSource = 'gps' | 'map' | 'saved' | 'area';

export interface CustomerActiveLocation {
  label: string;
  address: string;
  lat: number;
  lng: number;
  source: CustomerLocationSource;
}

export interface DynamicDeliveryEtaInput {
  customerCoords: Coordinates | null | undefined;
  storeCoords: Coordinates | null | undefined;
  orderSubtotal?: number;
  freeDeliveryThreshold?: number;
}

export interface DynamicDeliveryEtaResult {
  hasCustomerLocation: boolean;
  hasStoreLocation: boolean;
  needsLocation: boolean;
  distanceKm: number | null;
  roadKm: number | null;
  distanceLabel: string;
  etaLabel: string;
  distanceText: string;
  etaText: string;
  estimatedMinutes: number;
  maxEtaMinutes: number;
  deliveryFee: number;
}

export function isValidCoordinatePair(coords: Coordinates | null | undefined): coords is Coordinates {
  if (!coords) return false;
  const { lat, lng } = coords;
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat === 0 && lng === 0) return false;
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export function formatRoadDistance(roadKm: number): string {
  if (!Number.isFinite(roadKm) || roadKm < 0) return 'Distance unavailable';
  if (roadKm < 1) {
    return `${Math.round(roadKm * 1000)} m`;
  }
  return `${roadKm.toFixed(1)} km`;
}

export function computeDeliveryEtaFromRoadKm(roadKm: number): {
  minMins: number;
  maxMins: number;
  etaLabel: string;
} {
  const transitMins = Math.ceil((Math.max(0, roadKm) / AVG_RIDER_SPEED_KMH) * 60);
  const minMins = Math.max(12, BASE_PREP_MINS + transitMins);
  const maxMins = minMins + ETA_WINDOW_SPREAD_MINS;
  return {
    minMins,
    maxMins,
    etaLabel: `${minMins}\u2013${maxMins} mins`,
  };
}

export function calculateScaledDeliveryFee(
  roadKm: number | null,
  orderSubtotal = 0,
  freeDeliveryThreshold = 999
): number {
  if (orderSubtotal >= freeDeliveryThreshold && orderSubtotal > 0) return 0;
  if (roadKm === null || !Number.isFinite(roadKm)) return 49;
  if (roadKm <= 3) return 49;
  if (roadKm <= 6) return 69;
  if (roadKm <= 10) return 99;
  return 129;
}

export function calculateDynamicDeliveryEta({
  customerCoords,
  storeCoords,
  orderSubtotal = 0,
  freeDeliveryThreshold = 999,
}: DynamicDeliveryEtaInput): DynamicDeliveryEtaResult {
  const hasCustomerLocation = isValidCoordinatePair(customerCoords);
  const hasStoreLocation = isValidCoordinatePair(storeCoords);

  if (!hasCustomerLocation) {
    return {
      hasCustomerLocation: false,
      hasStoreLocation,
      needsLocation: true,
      distanceKm: null,
      roadKm: null,
      distanceLabel: 'Set location for ETA',
      etaLabel: 'Set location for ETA',
      distanceText: 'Set location for ETA',
      etaText: 'Set location for ETA',
      estimatedMinutes: 0,
      maxEtaMinutes: 0,
      deliveryFee: calculateScaledDeliveryFee(null, orderSubtotal, freeDeliveryThreshold),
    };
  }

  if (!hasStoreLocation) {
    return {
      hasCustomerLocation: true,
      hasStoreLocation: false,
      needsLocation: false,
      distanceKm: null,
      roadKm: null,
      distanceLabel: 'Distance unavailable',
      etaLabel: 'Distance unavailable',
      distanceText: 'Distance unavailable',
      etaText: 'Distance unavailable',
      estimatedMinutes: 0,
      maxEtaMinutes: 0,
      deliveryFee: calculateScaledDeliveryFee(null, orderSubtotal, freeDeliveryThreshold),
    };
  }

  const rawKm = calculateDistanceInKm(
    customerCoords.lat,
    customerCoords.lng,
    storeCoords.lat,
    storeCoords.lng
  );
  const roadKm = rawKm * ROAD_ROUTING_MULTIPLIER;
  const distanceLabel = formatRoadDistance(roadKm);
  const { minMins, maxMins, etaLabel } = computeDeliveryEtaFromRoadKm(roadKm);
  const deliveryFee = calculateScaledDeliveryFee(roadKm, orderSubtotal, freeDeliveryThreshold);

  return {
    hasCustomerLocation: true,
    hasStoreLocation: true,
    needsLocation: false,
    distanceKm: Number(roadKm.toFixed(2)),
    roadKm,
    distanceLabel,
    etaLabel,
    distanceText: distanceLabel,
    etaText: etaLabel,
    estimatedMinutes: minMins,
    maxEtaMinutes: maxMins,
    deliveryFee,
  };
}
