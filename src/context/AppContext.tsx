import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppSettings, ToastNotification } from '../types';

const WATCHLIST_KEY = 'marketscope_watchlist_v1';
const SETTINGS_KEY = 'marketscope_settings_v1';

const DEFAULT_WATCHLIST = ['RELIANCE', 'TCS', 'INFY', 'AAPL', 'NVDA'];

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultExchange: 'NSE',
  defaultTimeframe: '6M',
  defaultHorizon: '7d',
  dataMode: import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'mock',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  notifications: {
    watchlistAlerts: true,
    predictionCompleted: true,
    sentimentSpikes: false,
  },
  ui: {
    compactTables: false,
    showDisclaimerBanner: true,
    sidebarCollapsedDefault: false,
  },
};

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetSettings: () => void;
  toggleTheme: () => void;
  watchlist: string[];
  addToWatchlist: (ticker: string) => void;
  removeFromWatchlist: (ticker: string) => void;
  isInWatchlist: (ticker: string) => boolean;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  toasts: ToastNotification[];
  pushToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          notifications: { ...DEFAULT_SETTINGS.notifications, ...(parsed.notifications || {}) },
          ui: { ...DEFAULT_SETTINGS.ui, ...(parsed.ui || {}) },
        };
      }
    } catch {
      // ignore storage error
    }
    return DEFAULT_SETTINGS;
  });

  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return DEFAULT_WATCHLIST;
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(settings.ui.sidebarCollapsedDefault);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Persist watchlist
  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    } catch {
      // ignore
    }
  }, [watchlist]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    pushToast({ title: 'Settings restored', message: 'Default workspace preferences applied.', type: 'info' });
  }, [pushToast]);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const addToWatchlist = useCallback(
    (ticker: string) => {
      const normalized = ticker.toUpperCase();
      setWatchlist((prev) => {
        if (prev.includes(normalized)) return prev;
        return [normalized, ...prev];
      });
      pushToast({ title: `${normalized} added`, message: 'Saved to your local watchlist.', type: 'success' });
    },
    [pushToast]
  );

  const removeFromWatchlist = useCallback(
    (ticker: string) => {
      const normalized = ticker.toUpperCase();
      setWatchlist((prev) => prev.filter((t) => t !== normalized));
      pushToast({ title: `${normalized} removed`, message: 'Removed from your watchlist.', type: 'info' });
    },
    [pushToast]
  );

  const isInWatchlist = useCallback(
    (ticker: string) => watchlist.includes(ticker.toUpperCase()),
    [watchlist]
  );

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        toggleTheme,
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
