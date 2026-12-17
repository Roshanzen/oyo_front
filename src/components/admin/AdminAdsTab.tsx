import React, { useState } from 'react';
import { ExternalLink, Megaphone, RefreshCw, Trash2, Upload } from 'lucide-react';
import { adminService } from '../../services';
import { Advertisement } from '../../types';
import { resolveOptionalMediaUrl } from '../../utils';

const AD_PLACEMENT_LABELS: Record<string, string> = {
  homepage_between_arrivals_deals: 'Between Trending Products & New Arrivals',
  homepage_mid: 'Homepage Mid Banner',
  homepage_bottom: 'Homepage Bottom Strip',
  homepage_top: 'Homepage Top Banner',
  sidebar: 'Sidebar Banner',
};

interface AdminAdsTabProps {
  ads: Advertisement[];
  loading: boolean;
  adTitle: string;
  adSubtitle: string;
  adImageUrl: string;
  adDestUrl: string;
  adPlacement: string;
  adPriority: number;
  uploadingAdImg: boolean;
  setAdTitle: (v: string) => void;
  setAdSubtitle: (v: string) => void;
  setAdImageUrl: (v: string) => void;
  setAdDestUrl: (v: string) => void;
  setAdPlacement: (v: string) => void;
  setAdPriority: (v: number) => void;
  setUploadingAdImg: (b: boolean) => void;
  onUploadAsset: (
    file: File,
    entityType: string,
    setBusy: (b: boolean) => void,
    onDone: (url: string) => void
  ) => Promise<void>;
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const inputCls =
  'w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors';

export default function AdminAdsTab(props: AdminAdsTabProps) {
  const {
    ads,
    loading,
    adTitle,
    adSubtitle,
    adImageUrl,
    adDestUrl,
    adPlacement,
    adPriority,
    uploadingAdImg,
    setAdTitle,
    setAdSubtitle,
    setAdImageUrl,
    setAdDestUrl,
    setAdPlacement,
    setAdPriority,
    setUploadingAdImg,
    onUploadAsset,
    onRefresh,
    showToast,
  } = props;
  const [adStartsAt, setAdStartsAt] = useState('');
  const [adEndsAt, setAdEndsAt] = useState('');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans antialiased">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!adImageUrl.trim()) {
            showToast('Please upload or enter an advertisement image URL', 'error');
            return;
          }
          try {
            await adminService.createAdminAdvertisement({
              title: adTitle,
              subtitle: adSubtitle,
              image_url: adImageUrl.trim(),
              destination_url: adDestUrl.trim() || '/search',
              placement: adPlacement,
              priority: adPriority,
              starts_at: adStartsAt || undefined,
              ends_at: adEndsAt || undefined,
            });
            setAdTitle('');
            setAdSubtitle('');
            setAdImageUrl('');
            setAdDestUrl('/search');
            setAdStartsAt('');
            setAdEndsAt('');
            showToast('Advertisement campaign created', 'success');
            onRefresh();
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Unable to create advertisement', 'error');
          }
        }}
        className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <Megaphone className="w-3.5 h-3.5" />
          </span>
          <span>Create Storefront Advertisement</span>
        </h3>
        <input
          required
          value={adTitle}
          onChange={(e) => setAdTitle(e.target.value)}
          placeholder="Campaign Headline"
          className={inputCls}
        />
        <input
          value={adSubtitle}
          onChange={(e) => setAdSubtitle(e.target.value)}
          placeholder="Subtitle / Offer Details"
          className={inputCls}
        />
        <div className="flex gap-2 items-center">
          <label className="h-10 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-colors">
            {uploadingAdImg ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#059669]" /> : <Upload className="w-3.5 h-3.5 text-slate-500" />}
            <span>Upload</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadAsset(f, 'advertisement', setUploadingAdImg, setAdImageUrl);
                e.target.value = '';
              }}
            />
          </label>
          <input
            required
            value={adImageUrl}
            onChange={(e) => setAdImageUrl(e.target.value)}
            placeholder="Creative image URL *"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">Placement</label>
            <select
              value={adPlacement}
              onChange={(e) => setAdPlacement(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            >
              <option value="homepage_between_arrivals_deals">Between Trending Products &amp; New Arrivals</option>
              <option value="homepage_mid">Homepage Mid Banner</option>
              <option value="homepage_bottom">Homepage Bottom Strip</option>
              <option value="homepage_top">Homepage Top Banner</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">Priority</label>
            <input
              type="number"
              min="1"
              value={adPriority}
              onChange={(e) => setAdPriority(Number(e.target.value))}
              className={inputCls}
            />
          </div>
        </div>
        <input
          value={adDestUrl}
          onChange={(e) => setAdDestUrl(e.target.value)}
          placeholder="Destination route (e.g. /category/organic-gourmet)"
          className={inputCls}
        />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">Starts At</label>
            <input
              type="date"
              value={adStartsAt}
              onChange={(e) => setAdStartsAt(e.target.value)}
              className="w-full h-9 px-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-500 block mb-1">Ends At</label>
            <input
              type="date"
              value={adEndsAt}
              onChange={(e) => setAdEndsAt(e.target.value)}
              className="w-full h-9 px-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full h-10 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          Publish Advertisement
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {loading && ads.length === 0 ? (
          <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
            Loading advertisements...
          </div>
        ) : ads.length === 0 ? (
          <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
            No advertisements created yet.
          </div>
        ) : (
          ads.map((ad) => (
            <div
              key={ad.id}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={resolveOptionalMediaUrl(ad.image_url) || ad.image_url}
                  alt={ad.title}
                  className="w-20 h-14 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm truncate">{ad.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[10px] font-semibold text-[#059669]">
                      {AD_PLACEMENT_LABELS[ad.placement] || ad.placement}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
                        ad.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    >
                      {ad.is_active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate mt-0.5">{ad.subtitle}</p>
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> {ad.destination_url}
                    </span>
                    <span>·</span>
                    <span className="text-amber-700 font-semibold tabular-nums">{ad.clicks_count} clicks</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await adminService.updateAdminAdvertisement(ad.db_id, { is_active: !ad.is_active });
                      onRefresh();
                    } catch (err) {
                      showToast(err instanceof Error ? err.message : 'Unable to update advertisement', 'error');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  {ad.is_active ? 'Pause' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await adminService.deleteAdminAdvertisement(ad.db_id);
                      showToast('Advertisement deleted', 'info');
                      onRefresh();
                    } catch (err) {
                      showToast(err instanceof Error ? err.message : 'Unable to delete advertisement', 'error');
                    }
                  }}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
