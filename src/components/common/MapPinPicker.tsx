import React, { useEffect, useRef, useState } from 'react';
import { Coordinates, DeliveryZoneItem, Vendor } from '../../types';
import { extractCoordinates } from '../../utils';
import { isConfiguredGoogleMapsKey } from '../../utils/mapKey';
import { LeafletLocationPicker } from './LeafletLocationPicker';

interface MapPinPickerProps {
  coords: Coordinates | null | undefined;
  onChangeCoords: (coords: Coordinates) => void;
  vendors?: Vendor[];
  zones?: DeliveryZoneItem[];
  className?: string;
  zoom?: number;
  interactive?: boolean;
}

let googleMapsScriptPromise: Promise<boolean> | null = null;
export { isConfiguredGoogleMapsKey };

function loadGoogleMapsSdk(apiKey: string): Promise<boolean> {
  if (typeof window === 'undefined' || !isConfiguredGoogleMapsKey(apiKey)) {
    return Promise.resolve(false);
  }
  if ((window as any).google?.maps?.Map) return Promise.resolve(true);
  if (googleMapsScriptPromise) return googleMapsScriptPromise;

  googleMapsScriptPromise = new Promise((resolve) => {
    const prevAuthFailure = (window as any).gm_authFailure;
    let settled = false;
    (window as any).gm_authFailure = () => {
      if (!settled) {
        settled = true;
        resolve(false);
      }
      if (typeof prevAuthFailure === 'function') prevAuthFailure();
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (!settled) {
        settled = true;
        resolve(Boolean((window as any).google?.maps?.Map));
      }
    };
    script.onerror = () => {
      if (!settled) {
        settled = true;
        resolve(false);
      }
    };
    document.head.appendChild(script);
  });
  return googleMapsScriptPromise;
}

/**
 * Unified interactive map pin selector.
 * Renders Leaflet + OpenStreetMap by default, only upgrading to Google Maps JS SDK
 * when a real non-placeholder VITE_GOOGLE_MAPS_API_KEY is explicitly configured.
 */
export default function MapPinPicker({
  coords,
  onChangeCoords,
  vendors = [],
  zones = [],
  className = 'w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700',
  zoom = 15,
  interactive = true,
}: MapPinPickerProps) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const [useGoogle, setUseGoogle] = useState(false);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const gMapRef = useRef<any>(null);
  const gMarkerRef = useRef<any>(null);
  const onChangeRef = useRef(onChangeCoords);
  onChangeRef.current = onChangeCoords;

  const validCoords = extractCoordinates(coords) || { lat: 27.7172, lng: 85.324 };

  useEffect(() => {
    let active = true;
    if (!isConfiguredGoogleMapsKey(apiKey)) {
      setUseGoogle(false);
      return;
    }
    loadGoogleMapsSdk(apiKey).then((ok) => {
      if (active) setUseGoogle(ok);
    });
    return () => {
      active = false;
    };
  }, [apiKey]);

  useEffect(() => {
    if (!useGoogle || !mapElRef.current || !(window as any).google?.maps) return;
    const gmaps = (window as any).google.maps;

    if (!gMapRef.current) {
      const map = new gmaps.Map(mapElRef.current, {
        center: { lat: validCoords.lat, lng: validCoords.lng },
        zoom,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      });
      const marker = new gmaps.Marker({
        position: { lat: validCoords.lat, lng: validCoords.lng },
        map,
        draggable: interactive,
      });

      if (interactive) {
        map.addListener('click', (e: any) => {
          if (!e?.latLng) return;
          const next = { lat: Number(e.latLng.lat().toFixed(6)), lng: Number(e.latLng.lng().toFixed(6)) };
          marker.setPosition(next);
          onChangeRef.current(next);
        });
        marker.addListener('dragend', () => {
          const pos = marker.getPosition();
          if (!pos) return;
          onChangeRef.current({ lat: Number(pos.lat().toFixed(6)), lng: Number(pos.lng().toFixed(6)) });
        });
      }

      gMapRef.current = map;
      gMarkerRef.current = marker;
    } else {
      gMapRef.current.panTo({ lat: validCoords.lat, lng: validCoords.lng });
      gMarkerRef.current?.setPosition({ lat: validCoords.lat, lng: validCoords.lng });
    }
  }, [useGoogle, validCoords.lat, validCoords.lng, zoom, interactive]);

  if (!useGoogle) {
    return (
      <LeafletLocationPicker
        coords={coords}
        onChangeCoords={onChangeCoords}
        vendors={vendors}
        zones={zones}
        className={className}
        zoom={zoom}
        interactive={interactive}
      />
    );
  }

  return <div ref={mapElRef} className={className} />;
}
