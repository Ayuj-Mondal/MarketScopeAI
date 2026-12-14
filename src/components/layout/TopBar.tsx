import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Clock,
  Menu,
  Search,
  Settings,
  BookOpen,
  Sun,
  Moon,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MOCK_STOCKS } from '../../data/mockStocks';
import { formatCurrency, formatSignedPercent } from '../../utils/format';

interface RouteMeta {
  title: string;
  breadcrumb: string[];
}

function getRouteMeta(pathname: string): RouteMeta {
  if (pathname === '/') return { title: 'Overview', breadcrumb: ['MarketScope AI', 'Overview'] };
  if (pathname.startsWith('/analysis')) {
    const parts = pathname.split('/').filter(Boolean);
    const ticker = parts[1] ? parts[1].toUpperCase() : null;
    return {
      title: 'Stock Analysis',
      breadcrumb: ticker ? ['MarketScope AI', 'Stock Analysis', ticker] : ['MarketScope AI', 'Stock Analysis'],
    };
  }
  if (pathname.startsWith('/prediction')) {
    const parts = pathname.split('/').filter(Boolean);
    const ticker = parts[1] ? parts[1].toUpperCase() : null;
    return {
      title: 'Stock Prediction',
      breadcrumb: ticker ? ['MarketScope AI', 'Stock Prediction', ticker] : ['MarketScope AI', 'Stock Prediction'],
    };
  }
  if (pathname.startsWith('/news')) return { title: 'News & Sentiment', breadcrumb: ['MarketScope AI', 'News & Sentiment'] };
  if (pathname.startsWith('/chatbot')) return { title: 'AI Chatbot', breadcrumb: ['MarketScope AI', 'AI Chatbot'] };
  if (pathname.startsWith('/help')) return { title: 'Help & Tutorials', breadcrumb: ['MarketScope AI', 'Help & Tutorials'] };
  if (pathname.startsWith('/settings')) return { title: 'Settings', breadcrumb: ['MarketScope AI', 'Settings'] };
  return { title: 'Overview', breadcrumb: ['MarketScope AI', 'Overview'] };
}

interface AlertItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  link: string;
}

export function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setMobileMenuOpen, settings, toggleTheme } = useApp();
  const meta = getRouteMeta(location.pathname);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: 'al-1',
      title: 'RELIANCE volume spike (Demo)',
      detail: 'Turnover is 1.42x above its 20-session rolling average.',
      time: '12m ago',
      read: false,
      link: '/analysis/RELIANCE',
    },
    {
      id: 'al-2',
      title: 'Walk-forward evaluation note',
      detail: 'TCS 7-session Naive baseline outperformed ML candidates.',
      time: '1h ago',
      read: false,
      link: '/prediction/TCS',
    },
    {
      id: 'al-3',
      title: 'NVDA sentiment shift',
      detail: 'Recent news feed scored +0.84 Positive in demo analytics.',
      time: '2h ago',
      read: true,
      link: '/news',
    },
  ]);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MOCK_STOCKS.slice(0, 6);
    return MOCK_STOCKS.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.exchange.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [searchQuery]);

  const unreadCount = alerts.filter((a) => !a.read).length;

  const handleSelectStock = (ticker: string) => {
    setSearchQuery('');
    setSearchOpen(false);
    navigate(`/analysis/${ticker}`);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      e.preventDefault();
      handleSelectStock(searchResults[0].ticker);
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  };

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-bg-main/95 backdrop-blur-sm px-4 sm:px-6">
      {/* Left: Mobile Trigger + Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg p-2 text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-text-muted">
            {meta.breadcrumb.map((crumb, idx) => (
              <React.Fragment key={crumb + idx}>
                {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0" />}
                <span className={idx === meta.breadcrumb.length - 1 ? 'text-text-secondary font-medium' : ''}>
                  {crumb}
                </span>
              </React.Fragment>
            ))}
          </div>
          <h1 className="text-base sm:text-lg font-semibold text-text-primary truncate leading-tight">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Right: Global Search + Market Status + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Global Stock Search */}
        <div ref={searchRef} className="relative w-44 sm:w-64 md:w-72">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search ticker or company..."
              aria-label="Global stock search"
              className="w-full rounded-lg border border-border-subtle bg-bg-card pl-9 pr-3 py-1.5 text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
            />
          </div>

          {searchOpen && (
            <div className="absolute right-0 mt-1.5 w-72 sm:w-80 rounded-xl border border-border-subtle bg-bg-card shadow-xl overflow-hidden z-40">
              <div className="px-3 py-2 border-b border-border-subtle text-[11px] font-medium text-text-muted flex items-center justify-between">
                <span>Stocks (Demo Universe)</span>
                <span>Enter to open</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle/50">
                {searchResults.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-text-secondary">
                    No matching ticker found for "{searchQuery}".
                  </div>
                ) : (
                  searchResults.map((stock) => {
                    const pos = stock.changePercent >= 0;
                    return (
                      <button
                        key={stock.ticker}
                        type="button"
                        onClick={() => handleSelectStock(stock.ticker)}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-bg-elevated/70 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-text-primary">{stock.ticker}</span>
                            <span className="text-[11px] text-text-muted">{stock.exchange}</span>
                          </div>
                          <p className="text-xs text-text-secondary truncate">{stock.name}</p>
                        </div>
                        <div className="text-right shrink-0 font-mono tabular-nums">
                          <div className="text-xs font-medium text-text-primary">
                            {formatCurrency(stock.price, stock.currency)}
                          </div>
                          <div className={`text-[11px] ${pos ? 'text-positive' : 'text-negative'}`}>
                            {formatSignedPercent(stock.changePercent)}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Market Status Indicator */}
        <div
          className="hidden xl:flex items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-secondary whitespace-nowrap"
          title="Market hours and data mode"
        >
          <Clock className="h-3.5 w-3.5 text-positive shrink-0" />
          <span>NSE Open</span>
          <span className="text-text-muted" aria-hidden="true">·</span>
          <span className="text-text-muted">{settings.dataMode === 'mock' ? 'Demo' : 'API'}</span>
        </div>

        {/* Notifications Popover */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            aria-label="Open notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-primary px-1 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border-subtle bg-bg-card shadow-xl overflow-hidden z-40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
                <span className="text-xs font-semibold text-text-primary">Workspace Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-[11px] font-medium text-accent-primary hover:underline"
                  >
                    <Check className="h-3 w-3" />
                    Mark read
                  </button>
                )}
              </div>
              <div className="divide-y divide-border-subtle/60 max-h-72 overflow-y-auto">
                {alerts.map((al) => (
                  <Link
                    key={al.id}
                    to={al.link}
                    onClick={() => {
                      setAlerts((prev) => prev.map((x) => (x.id === al.id ? { ...x, read: true } : x)));
                      setNotifOpen(false);
                    }}
                    className={`block px-4 py-3 hover:bg-bg-elevated/60 transition-colors ${
                      !al.read ? 'bg-accent-primary/5' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-text-primary">{al.title}</span>
                      <span className="text-[11px] text-text-muted shrink-0">{al.time}</span>
                    </div>
                    <p className="text-xs text-text-secondary mt-0.5 leading-snug">{al.detail}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar / Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-label="Open profile menu"
            className="flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-2 text-xs font-semibold text-text-primary hover:bg-bg-elevated transition-colors"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-accent-primary/15 text-[11px] font-bold text-accent-primary">
              MA
            </span>
            <span className="hidden md:inline whitespace-nowrap">Analyst</span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border-subtle bg-bg-card shadow-xl overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-border-subtle">
                <p className="text-xs font-semibold text-text-primary">Market Analyst</p>
                <p className="text-[11px] text-text-muted">Analytics Workspace</p>
              </div>
              <div className="p-1.5 space-y-0.5">
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Workspace Settings</span>
                </Link>
                <Link
                  to="/help"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Help & Tutorials</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
                >
                  {settings.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
