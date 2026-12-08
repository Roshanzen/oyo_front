import React from 'react';
import { useToast } from '../../hooks';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none font-sans antialiased">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-lg border bg-white/95 backdrop-blur-md animate-in slide-in-from-bottom-2 fade-in duration-200 text-xs font-semibold dark:bg-[#0F172A]/95 ${
            toast.type === 'error'
              ? 'border-rose-200 text-rose-700 dark:text-rose-300 dark:border-rose-800/70'
              : toast.type === 'info'
              ? 'border-indigo-200 text-slate-800 dark:text-slate-200'
              : 'border-emerald-200 text-slate-800 dark:text-slate-200 dark:border-emerald-800/70'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'error' ? (
              <span className="w-6 h-6 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 dark:bg-rose-950/50 dark:border-rose-800/70">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
              </span>
            ) : toast.type === 'info' ? (
              <span className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0 dark:bg-slate-800/80">
                <Info className="w-3.5 h-3.5 text-[#4F46E5]" />
              </span>
            ) : (
              <span className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 dark:bg-emerald-950/60 dark:border-emerald-800/70">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              </span>
            )}
            <span>{toast.message}</span>
          </div>

          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
