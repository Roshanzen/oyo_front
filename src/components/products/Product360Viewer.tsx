import React, { useEffect, useRef, useState } from 'react';
import { RotateCw, Play, Pause, MoveHorizontal } from 'lucide-react';

interface Product360ViewerProps {
  frames: string[];
  productName: string;
  hasDedicated360?: boolean;
}

export default function Product360Viewer({
  frames,
  productName,
  hasDedicated360 = false,
}: Product360ViewerProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);

  const safeFrames = frames.filter(Boolean);
  const total = safeFrames.length;

  useEffect(() => {
    setFrameIndex(0);
  }, [frames.length]);

  useEffect(() => {
    if (!autoSpin || total <= 1) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % total);
    }, 320);
    return () => window.clearInterval(timer);
  }, [autoSpin, total]);

  const stepFrame = (delta: number) => {
    if (total <= 1) return;
    setFrameIndex((prev) => (prev + delta + total) % total);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    draggingRef.current = true;
    startXRef.current = e.clientX;
    setAutoSpin(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || total <= 1) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) >= 24) {
      stepFrame(dx > 0 ? 1 : -1);
      startXRef.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const activeSrc = safeFrames[frameIndex] || '';
  const angleDeg = total > 1 ? Math.round((frameIndex / total) * 360) : 0;

  return (
    <div className="w-full h-full flex flex-col justify-between select-none">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden min-h-[280px]"
      >
        {activeSrc ? (
          <img
            src={activeSrc}
            alt={`${productName} 360 angle ${frameIndex + 1}`}
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain max-h-[380px] pointer-events-none transition-opacity duration-150"
          />
        ) : (
          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            No 360° frames available yet.
          </div>
        )}

        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-bold">
          <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>{hasDedicated360 ? '360° Interactive View' : '360° Multi-Angle Spin'}</span>
          <span className="text-emerald-300 tabular-nums">({angleDeg}°)</span>
        </div>
      </div>

      {/* Scrub Slider + Auto Spin */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          disabled={total <= 1}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-[#059669] dark:text-emerald-400 cursor-pointer disabled:opacity-40 shrink-0"
        >
          {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoSpin ? 'Pause' : 'Auto Spin'}</span>
        </button>

        <div className="flex-1 flex items-center gap-2">
          <MoveHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="range"
            min={0}
            max={Math.max(0, total - 1)}
            value={frameIndex}
            disabled={total <= 1}
            onChange={(e) => {
              setAutoSpin(false);
              setFrameIndex(Number(e.target.value));
            }}
            aria-label="360 view angle slider"
            className="w-full accent-[#059669] cursor-pointer dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700"
          />
        </div>

        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          {total > 0 ? `${frameIndex + 1}/${total}` : '0/0'}
        </span>
      </div>
    </div>
  );
}
