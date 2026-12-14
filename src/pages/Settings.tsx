import { RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HORIZON_OPTIONS } from '../data/mockPredictions';
import { AnalysisTimeframe, Exchange, ForecastHorizon } from '../types';

export default function Settings() {
  const { settings, updateSettings, resetSettings, pushToast } = useApp();
  const [apiUrlInput, setApiUrlInput] = useState(settings.apiBaseUrl);

  const handleSaveApiConfig = () => {
    updateSettings({ apiBaseUrl: apiUrlInput.trim() || 'http://localhost:8000/api/v1' });
    pushToast({
      title: 'Backend endpoint updated',
      message: `API base URL set to ${apiUrlInput.trim()}`,
      type: 'success',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary">Workspace Settings</h2>
          <p className="mt-1 text-xs sm:text-sm text-text-secondary">
            Preferences are persisted locally in your browser via localStorage.
          </p>
        </div>
        <button
          type="button"
          onClick={resetSettings}
          className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-3.5 py-2 text-xs font-medium text-text-primary hover:bg-bg-elevated transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restore Defaults</span>
        </button>
      </div>

      {/* Appearance & Theme */}
      <section className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Appearance</h3>
          <p className="text-xs text-text-muted">Dark mode is the primary workspace experience.</p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-text-secondary">Color Theme</span>
          <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1">
            {(['dark', 'light'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => updateSettings({ theme: mode })}
                className={`px-3.5 py-1.5 text-xs font-medium capitalize rounded-md transition-colors ${
                  settings.theme === mode
                    ? 'bg-accent-primary text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Market & Forecasting Defaults */}
      <section className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Analysis & Forecasting Defaults</h3>
          <p className="text-xs text-text-muted">Initial parameters applied when opening Stock Analysis or Prediction.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-exchange" className="block text-xs font-medium text-text-secondary mb-1.5">
              Default Exchange
            </label>
            <select
              id="set-exchange"
              value={settings.defaultExchange}
              onChange={(e) => updateSettings({ defaultExchange: e.target.value as Exchange })}
              className="w-full rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs sm:text-sm text-text-primary focus:border-accent-primary focus:outline-none"
            >
              {(['NSE', 'BSE', 'NASDAQ', 'NYSE'] as Exchange[]).map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="set-timeframe" className="block text-xs font-medium text-text-secondary mb-1.5">
              Default Chart Timeframe
            </label>
            <select
              id="set-timeframe"
              value={settings.defaultTimeframe}
              onChange={(e) => updateSettings({ defaultTimeframe: e.target.value as AnalysisTimeframe })}
              className="w-full rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs sm:text-sm text-text-primary focus:border-accent-primary focus:outline-none"
            >
              {(['1D', '5D', '1M', '6M', '1Y', '5Y'] as AnalysisTimeframe[]).map((tf) => (
                <option key={tf} value={tf}>
                  {tf}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="set-horizon" className="block text-xs font-medium text-text-secondary mb-1.5">
              Default Forecast Horizon
            </label>
            <select
              id="set-horizon"
              value={settings.defaultHorizon}
              onChange={(e) => updateSettings({ defaultHorizon: e.target.value as ForecastHorizon })}
              className="w-full rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs sm:text-sm text-text-primary focus:border-accent-primary focus:outline-none"
            >
              {HORIZON_OPTIONS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Notifications & UI Preferences */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-text-primary">Notification Preferences</h3>
          {(
            [
              ['watchlistAlerts', 'Watchlist threshold notifications'],
              ['predictionCompleted', 'Forecast completion toast alerts'],
              ['sentimentSpikes', 'Unusual news sentiment alerts'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 py-1.5 cursor-pointer text-xs sm:text-sm">
              <span className="text-text-secondary">{label}</span>
              <input
                type="checkbox"
                checked={settings.notifications[key]}
                onChange={(e) =>
                  updateSettings({
                    notifications: { ...settings.notifications, [key]: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded border-border-strong accent-accent-primary"
              />
            </label>
          ))}
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-text-primary">User Interface Preferences</h3>
          {(
            [
              ['compactTables', 'Compact historical OHLCV rows'],
              ['showDisclaimerBanner', 'Show experimental disclaimer footer'],
              ['sidebarCollapsedDefault', 'Start with sidebar collapsed'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 py-1.5 cursor-pointer text-xs sm:text-sm">
              <span className="text-text-secondary">{label}</span>
              <input
                type="checkbox"
                checked={settings.ui[key]}
                onChange={(e) =>
                  updateSettings({
                    ui: { ...settings.ui, [key]: e.target.checked },
                  })
                }
                className="h-4 w-4 rounded border-border-strong accent-accent-primary"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Backend API Integration Switch */}
      <section className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Backend Integration Configuration</h3>
          <p className="text-xs text-text-muted">
            Switch between built-in demonstration data and your team&apos;s FastAPI backend service.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm text-text-secondary">Data Source Mode</span>
          <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => updateSettings({ dataMode: 'mock' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                settings.dataMode === 'mock'
                  ? 'bg-accent-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Demo Mode (Mock)
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ dataMode: 'api' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                settings.dataMode === 'api'
                  ? 'bg-accent-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              FastAPI Backend
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="url"
            value={apiUrlInput}
            onChange={(e) => setApiUrlInput(e.target.value)}
            placeholder="http://localhost:8000/api/v1"
            aria-label="FastAPI Base URL"
            className="flex-1 rounded-lg border border-border-subtle bg-bg-main px-3.5 py-2 text-xs font-mono text-text-primary focus:border-accent-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSaveApiConfig}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-bg-elevated border border-border-subtle px-4 py-2 text-xs font-medium text-text-primary hover:border-accent-primary transition-colors whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save URL</span>
          </button>
        </div>
      </section>

      {/* Application Information */}
      <section className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-2 text-xs text-text-secondary">
        <h3 className="text-sm font-semibold text-text-primary">Application Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <span className="text-text-muted">Platform</span>
            <p className="font-medium text-text-primary">MarketScope AI</p>
          </div>
          <div>
            <span className="text-text-muted">Architecture</span>
            <p className="font-medium text-text-primary">React · TypeScript · Tailwind · FastAPI-Ready</p>
          </div>
          <div>
            <span className="text-text-muted">Focus</span>
            <p className="font-medium text-text-primary">Equity Forecasting & Financial Analytics</p>
          </div>
        </div>
      </section>
    </div>
  );
}
