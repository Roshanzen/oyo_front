import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Clock, MapPin, Navigation, RefreshCw, Truck, User } from 'lucide-react';
import { FleetLiveLocationItem } from '../../../types';

interface FleetLiveMapProps {
  riders: FleetLiveLocationItem[];
  selectedRiderId: string | null;
  onSelectRider: (id: string) => void;
  loading: boolean;
  staleThresholdSeconds: number;
  onRefresh: () => void;
}

function createRiderMarkerIcon(rider: FleetLiveLocationItem, isSelected: boolean) {
  const color = rider.is_gps_stale
    ? '#f59e0b'
    : rider.availability_status === 'BUSY'
    ? '#0284c7'
    : '#059669';
  const ring = isSelected ? 'box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.45), 0 4px 12px rgba(0,0,0,0.45);' : 'box-shadow: 0 3px 8px rgba(0,0,0,0.4);';
  return L.divIcon({
    className: 'fleet-rider-pin',
    html: `
      <div style="transform: translate(-50%, -100%); display:flex; flex-direction:column; align-items:center;">
        <div style="padding:2px 7px; border-radius:9999px; background:#0f172a; color:#f8fafc; border:1px solid ${color}; font-size:10px; font-weight:700; white-space:nowrap; margin-bottom:3px;">
          ${rider.full_name} (${rider.rider_code})
        </div>
        <div style="width:28px; height:28px; border-radius:50%; background:${color}; border:2px solid #ffffff; color:#fff; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; ${ring}">
          R
        </div>
      </div>
    `,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
  });
}

function createStopIcon(label: string, bg: string) {
  return L.divIcon({
    className: 'fleet-stop-pin',
    html: `
      <div style="transform: translate(-50%, -100%); display:flex; flex-direction:column; align-items:center;">
        <div style="padding:2px 7px; border-radius:6px; background:${bg}; color:#fff; font-size:10px; font-weight:700; white-space:nowrap; margin-bottom:3px; box-shadow:0 2px 6px rgba(0,0,0,0.35);">
          ${label}
        </div>
        <div style="width:14px; height:14px; border-radius:50%; background:${bg}; border:2px solid #fff;"></div>
      </div>
    `,
    iconSize: [14, 24],
    iconAnchor: [7, 24],
  });
}

export default function FleetLiveMap({
  riders,
  selectedRiderId,
  onSelectRider,
  loading,
  staleThresholdSeconds,
  onRefresh,
}: FleetLiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const safeRiders = Array.isArray(riders) ? riders : [];
  const ridersWithCoords = safeRiders.filter(
    (r) => r.current_lat !== null && r.current_lng !== null && r.location_sharing_enabled
  );
  const selectedRider =
    safeRiders.find((r) => r.id === selectedRiderId) || ridersWithCoords[0] || safeRiders[0] || null;

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [27.7172, 85.324],
      zoom: 12,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    const lg = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = lg;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const lg = layerGroupRef.current;
    if (!map || !lg) return;

    lg.clearLayers();
    const bounds: [number, number][] = [];

    ridersWithCoords.forEach((r) => {
      const lat = Number(r.current_lat);
      const lng = Number(r.current_lng);
      const isSel = selectedRider?.id === r.id;
      const marker = L.marker([lat, lng], {
        icon: createRiderMarkerIcon(r, isSel),
      });
      marker.on('click', () => onSelectRider(r.id));
      marker.addTo(lg);
      bounds.push([lat, lng]);

      if (isSel && r.active_assignment) {
        const asg = r.active_assignment;
        if (asg.pickup_lat && asg.pickup_lng) {
          const pLat = Number(asg.pickup_lat);
          const pLng = Number(asg.pickup_lng);
          L.marker([pLat, pLng], {
            icon: createStopIcon(`Pickup: ${asg.pickup_store_name}`, '#059669'),
          }).addTo(lg);
          bounds.push([pLat, pLng]);
        }
        if (asg.dropoff_lat && asg.dropoff_lng) {
          const dLat = Number(asg.dropoff_lat);
          const dLng = Number(asg.dropoff_lng);
          L.marker([dLat, dLng], {
            icon: createStopIcon(`Dropoff: ${asg.recipient_name}`, '#ea580c'),
          }).addTo(lg);
          bounds.push([dLat, dLng]);
        }
        if (Array.isArray(r.route_trail) && r.route_trail.length > 1) {
          const trailCoords = r.route_trail.map((pt) => [pt.lat, pt.lng] as [number, number]);
          L.polyline(trailCoords, { color: '#38bdf8', weight: 3.5, opacity: 0.85 }).addTo(lg);
        } else if (asg.pickup_lat && asg.pickup_lng && asg.dropoff_lat && asg.dropoff_lng) {
          L.polyline(
            [
              [Number(asg.pickup_lat), Number(asg.pickup_lng)],
              [lat, lng],
              [Number(asg.dropoff_lat), Number(asg.dropoff_lng)],
            ],
            { color: '#10b981', weight: 3, dashArray: '6 6', opacity: 0.85 }
          ).addTo(lg);
        }
      }
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 14, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    }
  }, [riders, selectedRider?.id]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[#059669]" />
            <span>Live Rider GPS Fleet Map</span>
          </h2>
          <p className="text-xs text-slate-500">
            Showing {ridersWithCoords.length} rider(s) with real active GPS coordinates (stale after {staleThresholdSeconds}s). Zero simulated positions.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-slate-900 flex items-center gap-1.5 cursor-pointer border border-slate-200"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Locations</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Map Canvas */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 overflow-hidden relative min-h-[460px]">
          <div ref={mapContainerRef} className="w-full h-[460px] z-10" />
          {ridersWithCoords.length === 0 && (
            <div className="absolute bottom-4 left-4 right-4 z-20 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-slate-700 flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                No riders are currently broadcasting live GPS coordinates. Riders appear here automatically once they go Online and enable device GPS sharing in the Rider Portal.
              </span>
            </div>
          )}
        </div>

        {/* Selected Rider & Roster Detail Panel */}
        <div className="xl:col-span-4 space-y-4">
          {selectedRider ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] tabular-nums text-sky-700">{selectedRider.rider_code}</span>
                  <h3 className="text-base font-extrabold text-slate-900">{selectedRider.full_name}</h3>
                  <p className="text-xs text-slate-500">
                    {selectedRider.vehicle_type} · {selectedRider.vehicle_number} · {selectedRider.phone}
                  </p>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2 py-1 rounded-full ${
                    !selectedRider.is_online
                      ? 'bg-slate-100 text-slate-500'
                      : selectedRider.availability_status === 'BUSY'
                      ? 'bg-sky-50 text-sky-700 border border-sky-200'
                      : 'bg-emerald-50 text-[#059669] border border-emerald-200'
                  }`}
                >
                  {selectedRider.is_online ? selectedRider.availability_status : 'OFFLINE'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span>Coordinates:</span>
                  <span className="tabular-nums text-slate-800">
                    {selectedRider.current_lat !== null && selectedRider.current_lng !== null
                      ? `${selectedRider.current_lat.toFixed(5)}, ${selectedRider.current_lng.toFixed(5)}`
                      : 'GPS Unavailable'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>Last GPS Update:</span>
                  <span className={selectedRider.is_gps_stale ? 'text-amber-700 font-semibold' : 'text-[#059669] font-semibold'}>
                    {selectedRider.last_location_at
                      ? new Date(selectedRider.last_location_at).toLocaleTimeString()
                      : 'Never'}
                    {selectedRider.is_gps_stale && selectedRider.last_location_at ? ' (Stale)' : ''}
                  </span>
                </div>
              </div>

              {selectedRider.active_assignment ? (
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#059669]" />
                      {selectedRider.active_assignment.order_number}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 font-bold text-[10px]">
                      {selectedRider.active_assignment.status}
                    </span>
                  </div>
                  <p className="text-slate-500">
                    <strong className="text-slate-800">Pickup:</strong> {selectedRider.active_assignment.pickup_store_name} ({selectedRider.active_assignment.pickup_address})
                  </p>
                  <p className="text-slate-500">
                    <strong className="text-slate-800">Dropoff:</strong> {selectedRider.active_assignment.recipient_name} · {selectedRider.active_assignment.dropoff_address}
                  </p>
                  {selectedRider.active_assignment.eta_minutes !== null && (
                    <div className="flex items-center gap-1.5 text-[#059669] font-bold pt-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Estimated Arrival: ~{selectedRider.active_assignment.eta_minutes} mins</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No active delivery assigned right now.</p>
              )}
            </div>
          ) : null}

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2 max-h-[260px] overflow-y-auto">
            <h4 className="text-xs font-extrabold text-slate-500 mb-2">
              Fleet Riders ({riders.length})
            </h4>
            {riders.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No approved riders registered yet.</p>
            ) : (
              riders.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onSelectRider(r.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    selectedRider?.id === r.id
                      ? 'bg-sky-50 border-sky-700 text-slate-900'
                      : 'bg-[#F8FAFC] border-slate-200/80 text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          !r.is_online ? 'bg-slate-500' : r.is_gps_stale ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                      />
                      <span className="font-bold text-xs truncate">{r.full_name}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {r.rider_code} · {r.vehicle_number}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 shrink-0">
                    {r.is_online ? r.availability_status : 'OFFLINE'}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
