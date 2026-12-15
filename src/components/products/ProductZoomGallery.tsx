import React, { useMemo, useState } from 'react';
import {
  Camera,
  RotateCw,
  Video,
  Heart,
  Share2,
  Maximize2,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { motion } from 'motion/react';
import Product360Viewer from './Product360Viewer';

interface ProductZoomGalleryProps {
  productName: string;
  galleryList: string[];
  activeImage: string;
  selectedImageIndex: number;
  onSelectImageIndex: (index: number) => void;
  frames360?: string[];
  videoUrl?: string;
  wishlisted: boolean;
  onToggleWishlist: () => void;
  onShare: () => void;
  onOpenLightbox: () => void;
}

function toYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '');
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export default function ProductZoomGallery({
  productName,
  galleryList,
  activeImage,
  selectedImageIndex,
  onSelectImageIndex,
  frames360 = [],
  videoUrl = '',
  wishlisted,
  onToggleWishlist,
  onShare,
  onOpenLightbox,
}: ProductZoomGalleryProps) {
  const [mediaMode, setMediaMode] = useState<'photos' | '360' | 'video'>('photos');
  const [mainImgError, setMainImgError] = useState(false);
  const [brokenThumbIdx, setBrokenThumbIdx] = useState<Record<number, boolean>>({});
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const spinFrames = useMemo(
    () => (frames360.length >= 2 ? frames360 : galleryList),
    [frames360, galleryList]
  );
  const hasVideo = Boolean(videoUrl && videoUrl.trim());
  const youtubeEmbed = hasVideo ? toYouTubeEmbedUrl(videoUrl.trim()) : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  return (
    <div className="space-y-3">
      {/* Media Mode Switcher Pills: Photos | 360° View | Video */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMediaMode('photos')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            mediaMode === 'photos'
              ? 'bg-[#059669] text-white border-[#059669]'
              : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Photos ({galleryList.length || 1})</span>
        </button>

        <button
          type="button"
          onClick={() => setMediaMode('360')}
          data-testid="toggle-360-view"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            mediaMode === '360'
              ? 'bg-[#059669] text-white border-[#059669]'
              : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>360° View</span>
        </button>

        {hasVideo && (
          <button
            type="button"
            onClick={() => setMediaMode('video')}
            data-testid="toggle-video-view"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              mediaMode === 'video'
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Product Video</span>
          </button>
        )}
      </div>

      {/* Main Gallery Row */}
      <div className="flex flex-col-reverse md:flex-row gap-4">
        {mediaMode === 'photos' && galleryList.length > 1 && (
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[500px] w-full md:w-[72px] shrink-0 py-1 md:py-0 no-scrollbar">
            {galleryList.map((img, idx) => {
              const isActive = selectedImageIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setMainImgError(false);
                    onSelectImageIndex(idx);
                  }}
                  className={`w-16 h-16 md:w-[72px] md:h-[72px] rounded-xl overflow-hidden bg-white border-2 transition-all duration-150 cursor-pointer shrink-0 p-1 flex items-center justify-center dark:bg-[#111827] ${
                    isActive
                      ? 'border-[#059669] shadow-sm ring-1 ring-emerald-500/30'
                      : 'border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-300 dark:border-slate-800'
                  }`}
                >
                  {!brokenThumbIdx[idx] && img ? (
                    <img
                      src={img}
                      alt={`${productName} thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenThumbIdx((prev) => ({ ...prev, [idx]: true }))}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Interactive Showcase Container */}
        <div className="relative flex-1 aspect-square rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden flex items-center justify-center p-5 sm:p-8 group dark:bg-[#111827] dark:border-slate-800">
          {mediaMode === '360' ? (
            <Product360Viewer
              frames={spinFrames}
              productName={productName}
              hasDedicated360={frames360.length >= 2}
            />
          ) : mediaMode === 'video' && hasVideo ? (
            <div className="w-full h-full flex items-center justify-center bg-black rounded-xl overflow-hidden">
              {youtubeEmbed ? (
                <iframe
                  src={youtubeEmbed}
                  title={`${productName} video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full min-h-[300px] border-0"
                />
              ) : (
                <video
                  src={videoUrl}
                  controls
                  playsInline
                  className="w-full h-full max-h-[440px] object-contain"
                />
              )}
            </div>
          ) : !mainImgError && activeImage ? (
            <div
              onMouseEnter={() => setIsZooming(true)}
              onMouseLeave={() => setIsZooming(false)}
              onMouseMove={handleMouseMove}
              onClick={onOpenLightbox}
              className="relative w-full h-full flex items-center justify-center overflow-hidden cursor-zoom-in"
            >
              <img
                src={activeImage}
                alt={productName}
                referrerPolicy="no-referrer"
                onError={() => setMainImgError(true)}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isZooming ? 'scale(1.9)' : 'scale(1)',
                }}
                className="w-full h-full object-contain max-h-[460px] transition-transform duration-150 ease-out"
              />
              <span className="hidden md:inline-flex items-center gap-1 absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-slate-900/70 text-white text-[10px] font-semibold pointer-events-none opacity-80 group-hover:opacity-100">
                <ZoomIn className="w-3 h-3" />
                <span>{isZooming ? 'Zoomed (click for fullscreen)' : 'Hover to zoom'}</span>
              </span>
            </div>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-slate-100 dark:from-emerald-950/40 dark:to-slate-900 rounded-xl flex flex-col items-center justify-center p-6 text-center">
              <Sparkles className="w-12 h-12 text-emerald-600 mb-3" />
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{productName}</span>
            </div>
          )}

          {/* Top-Right Floating Action Stack */}
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onToggleWishlist}
              aria-label="Save to Wishlist"
              className="w-9 h-9 rounded-full bg-white/95 shadow-md border border-slate-200/80 flex items-center justify-center cursor-pointer transition-colors dark:bg-[#0F172A]/95 dark:border-slate-800"
            >
              <Heart className={`w-4.5 h-4.5 transition-colors ${wishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-500 hover:text-rose-500 dark:text-slate-400'}`} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onShare}
              aria-label="Share product"
              className="w-9 h-9 rounded-full bg-white/95 shadow-md border border-slate-200/80 flex items-center justify-center cursor-pointer text-slate-600 hover:text-emerald-600 transition-colors dark:bg-[#0F172A]/95 dark:text-slate-400 dark:border-slate-800"
            >
              <Share2 className="w-4.5 h-4.5" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onOpenLightbox}
              aria-label="View fullscreen image"
              className="w-9 h-9 rounded-full bg-white/95 shadow-md border border-slate-200/80 flex items-center justify-center cursor-pointer text-slate-600 hover:text-emerald-600 transition-colors dark:bg-[#0F172A]/95 dark:text-slate-400 dark:border-slate-800"
            >
              <Maximize2 className="w-4.5 h-4.5" />
            </motion.button>
          </div>

          {mediaMode === 'photos' && galleryList.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/80 shadow-sm flex items-center gap-1.5 dark:bg-slate-900/90 dark:border-slate-800">
              {galleryList.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectImageIndex(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className="p-0.5 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      idx === selectedImageIndex ? 'w-5 bg-[#059669]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
