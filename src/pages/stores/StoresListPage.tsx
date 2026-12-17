import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, MapPin, Star, CheckCircle, Search, ArrowRight, RefreshCw } from 'lucide-react';
import { useApp } from '../../context';
import { useHomeData } from '../../hooks';
import { resolveOptionalMediaUrl } from '../../utils';
import { VendorMapModal } from '../../components/modals/VendorMapModal';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';

export default function StoresListPage() {
  const navigate = useNavigate();
  const { getDistanceToVendor, currentCoordinates, setLocationModalOpen } = useApp();
  const { vendors, loading, error, reload } = useHomeData();
  const [searchQuery, setSearchQuery] = useState('');
  const [vendorMapOpen, setVendorMapOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const approvedStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...vendors]
      .filter((v) => {
        const statusUpper = String(v.status || v.approval_status || '').toUpperCase();
        const approved =
          v.verified === true ||
          v.is_verified === true ||
          v.is_approved === true ||
          statusUpper === 'APPROVED';
        const isOnline = v.is_online !== false;
        if (!approved || !isOnline) return false;
        if (!q) return true;
        const hay = `${v.name || ''} ${v.location || ''} ${v.area || ''} ${(v.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .map((v) => {
        const vDist = getDistanceToVendor(v);
        const distanceKm =
          typeof vDist?.distanceKm === 'number' && Number.isFinite(vDist.distanceKm)
            ? vDist.distanceKm
            : Number.isFinite(Number(v.distance_km))
            ? Number(v.distance_km)
            : 9999;
        return { vendor: v, vDist, distanceKm };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [vendors, searchQuery, getDistanceToVendor, currentCoordinates]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24 md:pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 text-[11px] font-semibold mb-2">
            <Store className="w-3.5 h-3.5" />
            <span>Hyperlocal Fulfilment Directory</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            All Nearby Stores
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Verified neighbourhood stores sorted by distance from your selected delivery pin.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter stores or areas..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 dark:placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setVendorMapOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>Explore on Google Maps</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorAlert message={error} onRetry={reload} />
        </div>
      )}

      {loading && approvedStores.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 animate-pulse space-y-3"
            >
              <div className="h-36 rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4" />
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : approvedStores.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <Store className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">No matching active stores found</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Try clearing your filter or switching your delivery area to discover nearby stores.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              reload();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset &amp; Refresh</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {approvedStores.map(({ vendor, vDist }) => {
            const coverSrc = resolveOptionalMediaUrl(vendor.cover_image_url || vendor.image || vendor.logo_url);
            const logoSrc = resolveOptionalMediaUrl(vendor.logo_url || vendor.image);

            return (
              <div
                key={vendor.id}
                onClick={() => navigate(`/stores/${vendor.slug || vendor.id}`)}
                className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-emerald-300/80 dark:hover:border-emerald-500/70 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-36 rounded-xl overflow-hidden mb-3 bg-[#F8FAFC] dark:bg-slate-800 border border-slate-100 dark:border-slate-700/70">
                    {coverSrc && !brokenImages[`cover-${vendor.id}`] ? (
                      <img
                        src={coverSrc}
                        alt={vendor.name}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [`cover-${vendor.id}`]: true }))}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
                        <Store className="w-8 h-8 text-[#059669] dark:text-emerald-400" />
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-slate-900/95 border border-emerald-200 dark:border-emerald-700/80 text-[#059669] dark:text-emerald-400 text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#059669] dark:bg-emerald-400" />
                      <span>Online</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-2.5">
                    {logoSrc && !brokenImages[`logo-${vendor.id}`] ? (
                      <img
                        src={logoSrc}
                        alt={vendor.name}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [`logo-${vendor.id}`]: true }))}
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-800"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 font-bold flex items-center justify-center shrink-0 text-sm">
                        {(vendor.name || 'S').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#059669] dark:group-hover:text-emerald-400 transition-colors truncate">
                        {vendor.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {vendor.location || vendor.area}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-1.5 mb-2.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 text-[11px] font-semibold tabular-nums">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{vendor.rating ?? 4.8}</span>
                    </span>
                    {vendor.verified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 text-[11px] font-semibold">
                        <CheckCircle className="w-3 h-3" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs font-medium tabular-nums">
                  {vDist.needsLocation ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocationModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 rounded-full px-2.5 py-0.5 text-[11px] font-semibold hover:underline cursor-pointer truncate"
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{vDist.distanceLabel}</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 rounded-full px-2.5 py-0.5 text-[11px] font-semibold truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {vDist.hasStoreLocation
                          ? `${vDist.distanceLabel} · ${vDist.etaLabel}`
                          : vDist.distanceLabel}
                      </span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-0.5 text-[#059669] dark:text-emerald-400 font-bold shrink-0">
                    <span>Visit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <VendorMapModal
        isOpen={vendorMapOpen}
        onClose={() => setVendorMapOpen(false)}
        vendors={approvedStores.map((item) => item.vendor)}
        onSelectVendor={(vId) => {
          const v = vendors.find((vend) => vend.id === vId);
          navigate(`/stores/${v?.slug || vId}`);
        }}
      />
    </div>
  );
}
