import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FleetAssignment } from '../../../types';

interface RiderActiveMapProps {
  assignment: FleetAssignment;
  riderLat: number | null;
  riderLng: number | null;
}

export default function RiderActiveMap({ assignment, riderLat, riderLng }: RiderActiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const lgRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { center: [27.7172, 85.324], zoom: 13 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);
    const lg = L.layerGroup().addTo(map);
    mapRef.current = map;
    lgRef.current = lg;
    return () => {
      map.remove();
      mapRef.current = null;
      lgRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const lg = lgRef.current;
    if (!map || !lg) return;
    lg.clearLayers();
    const pts: [number, number][] = [];

    if (assignment.pickup_lat && assignment.pickup_lng) {
      const p: [number, number] = [Number(assignment.pickup_lat), Number(assignment.pickup_lng)];
      L.circleMarker(p, { radius: 8, color: '#059669', fillColor: '#10b981', fillOpacity: 0.9 })
        .bindPopup(`Pickup: ${assignment.pickup_store_name}`)
        .addTo(lg);
      pts.push(p);
    }
    if (riderLat !== null && riderLng !== null) {
      const r: [number, number] = [riderLat, riderLng];
      L.circleMarker(r, { radius: 9, color: '#ffffff', fillColor: '#0284c7', fillOpacity: 1, weight: 2.5 })
        .bindPopup('Your Live Location')
        .addTo(lg);
      pts.push(r);
    }
    if (assignment.dropoff_lat && assignment.dropoff_lng) {
      const d: [number, number] = [Number(assignment.dropoff_lat), Number(assignment.dropoff_lng)];
      L.circleMarker(d, { radius: 8, color: '#ea580c', fillColor: '#f97316', fillOpacity: 0.9 })
        .bindPopup(`Dropoff: ${assignment.recipient_name}`)
        .addTo(lg);
      pts.push(d);
    }
    if (pts.length > 1) {
      L.polyline(pts, { color: '#38bdf8', weight: 3, dashArray: '5 5' }).addTo(lg);
      map.fitBounds(pts, { padding: [35, 35], maxZoom: 15 });
    } else if (pts.length === 1) {
      map.setView(pts[0], 14);
    }
  }, [assignment.id, assignment.pickup_lat, assignment.pickup_lng, assignment.dropoff_lat, assignment.dropoff_lng, riderLat, riderLng]);

  return <div ref={containerRef} className="w-full h-64 rounded-2xl border border-slate-800 overflow-hidden" />;
}
