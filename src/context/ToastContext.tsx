import React, { useCallback, useContext, useRef, useState } from 'react';
import { APP_CONFIG } from '../config';
import { Toast } from '../types';
import { createHmrContext } from './createHmrContext';

export interface ToastContextType {
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info', options?: { id?: string }) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createHmrContext<ToastContextType>('ToastContext');

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismissToast = useCallback((id: string) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success', options?: { id?: string }) => {
      const dedupeKey = options?.id || `${type}:${message}`;
      const id = dedupeKey;

      if (timersRef.current[id]) {
        clearTimeout(timersRef.current[id]);
      }

      setToasts((prev) => {
        const filtered = prev.filter((item) => item.id !== id && !(item.type === type && item.message === message));
        return [...filtered, { id, message, type }].slice(-3);
      });

      timersRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, APP_CONFIG.TOAST_DURATION_MS);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToastContext(): ToastContextType {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastContext must be used within a ToastProvider');
  return ctx;
}
