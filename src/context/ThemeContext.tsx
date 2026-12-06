import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { APP_CONFIG } from '../config';
import { ThemeMode } from '../types';
import { safeStorage } from '../utils';

export interface ThemeContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Unified Ezeyhostel Light Mode across all portals and storefront surfaces
  const [theme, setThemeState] = useState<ThemeMode>('light');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('dark');
    }
    safeStorage.set(APP_CONFIG.STORAGE_KEYS.THEME, 'light');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState('light');
  }, []);

  const setTheme = useCallback((_newTheme: ThemeMode) => {
    setThemeState('light');
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within a ThemeProvider');
  return ctx;
}
