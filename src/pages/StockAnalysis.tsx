import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDownUp,
  Bookmark,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { CandlestickChart, MainChartType } from '../components/charts/CandlestickChart';
import { MacdMiniChart, RsiMiniChart } from '../components/charts/TechnicalMiniChart';
import { useApp } from '../context/AppContext';
import { MOCK_STOCKS } from '../data/mockStocks';
import { stockService } from '../services/stockService';
import {
  AnalysisTimeframe,
  Exchange,
  OHLCVBar,
  StockSummary,
  TechnicalIndicators,
} from '../types';
import {
  formatCurrency,
  formatNumber,
  formatSignedNumber,
  formatSignedPercent,
  formatVolume,
} from '../utils/format';

const TIMEFRAMES: AnalysisTimeframe[] = ['1D', '5D', '1M', '6M', '1Y', '5Y'];
type SortKey = 'time' | 'open' | 'high' | 'low' | 'close' | 'volume';

export default function StockAnalysis() {
  const { ticker: paramTicker } = useParams();
  const navigate = useNavigate();
  const { settings, isInWatchlist, addToWatchlist, removeFromWatchlist } = useApp();

  const activeTicker = (paramTicker || 'RELIANCE').toUpperCase();
  const [stock, setStock] = useState<StockSummary | null>(null);
  const [exchange, setExchange] = useState<Exchange>(settings.defaultExchange);
  const [timeframe, setTimeframe] = useState<AnalysisTimeframe>(settings.defaultTimeframe);
  const [chartType, setChartType] = useState<MainChartType>('candlestick');

  const [showSma20, setShowSma20] = useState(true);
  const [showEma12, setShowEma12] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);

  const [bars, setBars] = useState<OHLCVBar[]>([]);
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [searchDropdown, setSearchDropdown] = useState(false);

  // Historical Table state
  const [tableFilter, setTableFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('time');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = settings.ui.compactTables ? 12 : 8;

  useEffect(() => {
    let mounted = true;
    async function loadSummary() {
      const summary = await stockService.getStockSummary(activeTicker);
      if (!mounted) return;
      setStock(summary);
      setExchange(summary.exchange);
    }
    loadSummary();
    return () => {
      mounted = false;
    };
  }, [activeTicker, settings.dataMode]);

  useEffect(() => {
    let mounted = true;
    async function loadSeries() {
      setLoading(true);
      try {
        const [ohlcv, tech] = await Promise.all([
          stockService.getHistoricalOHLCV(activeTicker, timeframe, exchange),
          stockService.getTechnicalIndicators(activeTicker, timeframe, exchange),
        ]);
        if (!mounted) return;
        setBars(ohlcv);
        setIndicators(tech);
        setPage(1);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadSeries();
    return () => {
      mounted = false;
    };
  }, [activeTicker, timeframe, exchange, settings.dataMode]);

  const searchMatches = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return MOCK_STOCKS;
    return MOCK_STOCKS.filter(
      (s) => s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [searchInput]);

  const filteredAndSortedBars = useMemo(() => {
    const q = tableFilter.trim().toLowerCase();
    const filtered = q ? bars.filter((b) => b.time.toLowerCase().includes(q)) : [...bars];
    filtered.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av < bv) return sortAsc ? -1 : 1;
      if (av > bv) return sortAsc ? 1 : -1;
      return 0;
    });
    return filtered;
  }, [bars, tableFilter, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedBars.length / pageSize));
  const pagedBars = filteredAndSortedBars.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  if (!stock) {
    return <div className="h-96 rounded-xl border border-border-subtle bg-bg-card animate-pulse" />;
  }

  const positive = stock.changePercent >= 0;
  const tracked = isInWatchlist(stock.ticker);

  const rsiZone =
    indicators && indicators.rsi14 >= 70
      ? { label: 'Overbought', color: 'text-negative' }
      : indicators && indicators.rsi14 <= 30
        ? { label: 'Oversold', color: 'text-positive' }
        : { label: 'Neutral', color: 'text-accent-primary' };

  return (
    <div className="space-y-6">
      {/* Stock Selection & Terminal Header */}
      <section className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Ticker + Company + Price */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-muted">
              <span className="font-mono font-semibold text-accent-primary">{stock.ticker}</span>
              <span aria-hidden="true">·</span>
              <span>{stock.sector}</span>
              <span aria-hidden="true">·</span>
              <span>{stock.marketStatus}</span>
              <span aria-hidden="true">·</span>
              <span>Demo Data</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-4">
              <h2 className="text-xl sm:text-2xl font-bold text-text-primary">{stock.name}</h2>
              <div className="flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-2xl font-bold text-text-primary">
                  {formatCurrency(stock.price, stock.currency)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-sm font-semibold ${
                    positive ? 'text-positive' : 'text-negative'
                  }`}
                >
                  {positive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {formatSignedNumber(stock.change)} ({formatSignedPercent(stock.changePercent)})
                </span>
              </div>
            </div>
          </div>

          {/* Search, Exchange Switcher, Watchlist & Predict Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-48 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
              <input
                type="text"
                value={searchInput}
                onFocus={() => setSearchDropdown(true)}
                onBlur={() => window.setTimeout(() => setSearchDropdown(false), 180)}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setSearchDropdown(true);
                }}
                placeholder="Switch stock..."
                aria-label="Search and switch stock"
                className="w-full rounded-lg border border-border-subtle bg-bg-main pl-8 pr-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
              />
              {searchDropdown && (
                <div className="absolute left-0 right-0 mt-1 rounded-lg border border-border-subtle bg-bg-card shadow-xl max-h-60 overflow-y-auto z-30">
                  {searchMatches.map((m) => (
                    <button
                      key={m.ticker}
                      type="button"
                      onMouseDown={() => {
                        setSearchInput('');
                        setSearchDropdown(false);
                        navigate(`/analysis/${m.ticker}`);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-bg-elevated transition-colors"
                    >
                      <span className="font-mono font-semibold text-text-primary">{m.ticker}</span>
                      <span className="text-text-secondary truncate ml-2">{m.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <select
              value={exchange}
              onChange={(e) => setExchange(e.target.value as Exchange)}
              aria-label="Select exchange"
              className="rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs font-medium text-text-primary focus:border-accent-primary focus:outline-none"
            >
              {stock.availableExchanges.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => (tracked ? removeFromWatchlist(stock.ticker) : addToWatchlist(stock.ticker))}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                tracked
                  ? 'border-accent-primary/50 bg-accent-primary/10 text-accent-primary'
                  : 'border-border-subtle bg-bg-elevated text-text-primary hover:border-accent-primary'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{tracked ? 'In Watchlist' : 'Watchlist'}</span>
            </button>

            <Link
              to={`/prediction/${stock.ticker}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent-primary px-3.5 py-2 text-xs font-medium text-white hover:bg-accent-primary/90 transition-colors whitespace-nowrap"
            >
              <BrainCircuit className="h-3.5 w-3.5" />
              <span>Forecast</span>
            </Link>
          </div>
        </div>

        {/* Key Session Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-3 border-t border-border-subtle text-xs">
          <div>
            <div className="text-text-muted">Prev. Close</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">
              {formatCurrency(stock.previousClose, stock.currency)}
            </div>
          </div>
          <div>
            <div className="text-text-muted">Day Range</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">
              {formatNumber(stock.dayLow)} – {formatNumber(stock.dayHigh)}
            </div>
          </div>
          <div>
            <div className="text-text-muted">52W Range</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">
              {formatNumber(stock.low52W)} – {formatNumber(stock.high52W)}
            </div>
          </div>
          <div>
            <div className="text-text-muted">Volume</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">
              {formatVolume(stock.volume)}
            </div>
          </div>
          <div>
            <div className="text-text-muted">Market Cap</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">{stock.marketCap}</div>
          </div>
          <div>
            <div className="text-text-muted">P/E Ratio</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">{stock.peRatio}</div>
          </div>
        </div>
      </section>

      {/* Main TradingView Lightweight Chart */}
      <section className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Timeframe Selector */}
          <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  timeframe === tf ? 'bg-accent-primary text-white' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Type & Overlay Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1">
              {(['candlestick', 'area', 'line'] as MainChartType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setChartType(type)}
                  className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md transition-colors whitespace-nowrap ${
                    chartType === type
                      ? 'bg-bg-card text-text-primary shadow-sm'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setShowSma20((v) => !v)}
                className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                  showSma20
                    ? 'border-accent-secondary bg-accent-secondary/15 text-accent-secondary'
                    : 'border-border-subtle text-text-secondary hover:text-text-primary'
                }`}
              >
                SMA 20
              </button>
              <button
                type="button"
                onClick={() => setShowEma12((v) => !v)}
                className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                  showEma12
                    ? 'border-warning bg-warning/15 text-warning'
                    : 'border-border-subtle text-text-secondary hover:text-text-primary'
                }`}
              >
                EMA 12
              </button>
              <button
                type="button"
                onClick={() => setShowBollinger((v) => !v)}
                className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                  showBollinger
                    ? 'border-accent-primary bg-accent-primary/15 text-accent-primary'
                    : 'border-border-subtle text-text-secondary hover:text-text-primary'
                }`}
              >
                Bollinger
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="h-[420px] rounded-lg border border-border-subtle bg-bg-elevated/40 animate-pulse" />
        ) : (
          <CandlestickChart
            bars={bars}
            chartType={chartType}
            currency={stock.currency}
            showSma20={showSma20}
            showEma12={showEma12}
            showBollinger={showBollinger}
          />
        )}
      </section>

      {/* Technical Indicators Section */}
      {indicators && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-text-primary">Technical Indicators</h3>
            <span className="text-xs text-text-muted">Computed over {timeframe} window</span>
          </div>

          {/* Indicator Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* RSI Gauge Card */}
            <div className="rounded-xl border border-border-subtle bg-bg-card p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary font-medium">RSI (14)</span>
                <span className={`font-semibold ${rsiZone.color}`}>{rsiZone.label}</span>
              </div>
              <div className="font-mono text-xl font-bold tabular-nums text-text-primary">
                {indicators.rsi14.toFixed(2)}
              </div>
              <div className="h-2 w-full rounded-full bg-bg-elevated overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-positive via-accent-primary to-negative transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, indicators.rsi14))}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-text-muted font-mono tabular-nums">
                <span>30 Oversold</span>
                <span>70 Overbought</span>
              </div>
            </div>

            {/* Moving Averages Card */}
            <div className="rounded-xl border border-border-subtle bg-bg-card p-4 space-y-2">
              <div className="text-xs font-medium text-text-secondary">Moving Averages</div>
              <div className="space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-text-muted">SMA 20 / 50</span>
                  <span className="text-text-primary font-semibold">
                    {formatNumber(indicators.sma20)} / {formatNumber(indicators.sma50)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">SMA 200</span>
                  <span className="text-text-primary font-semibold">{formatNumber(indicators.sma200)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">EMA 12 / 26</span>
                  <span className="text-text-primary font-semibold">
                    {formatNumber(indicators.ema12)} / {formatNumber(indicators.ema26)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bollinger Bands Card */}
            <div className="rounded-xl border border-border-subtle bg-bg-card p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary font-medium">Bollinger Bands (20, 2)</span>
                <span className="font-mono text-text-muted">{indicators.bollinger.bandwidth}% width</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-text-muted">Upper Band</span>
                  <span className="text-text-primary font-semibold">{formatNumber(indicators.bollinger.upper)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Middle (SMA 20)</span>
                  <span className="text-text-primary font-semibold">{formatNumber(indicators.bollinger.middle)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Lower Band</span>
                  <span className="text-text-primary font-semibold">{formatNumber(indicators.bollinger.lower)}</span>
                </div>
              </div>
            </div>

            {/* Volatility & Momentum Card */}
            <div className="rounded-xl border border-border-subtle bg-bg-card p-4 space-y-2">
              <div className="text-xs font-medium text-text-secondary">Volatility & Momentum</div>
              <div className="space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-text-muted">ATR (14)</span>
                  <span className="text-text-primary font-semibold">{formatNumber(indicators.atr14)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Momentum (10)</span>
                  <span
                    className={`font-semibold ${
                      indicators.momentum10 >= 0 ? 'text-positive' : 'text-negative'
                    }`}
                  >
                    {formatSignedPercent(indicators.momentum10)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Rolling Volatility (20d)</span>
                  <span className="text-text-primary font-semibold">{indicators.rollingVolatility20.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* RSI & MACD Oscillator Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border-subtle bg-bg-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-primary">RSI (14) Trajectory</span>
                <span className="font-mono text-xs tabular-nums text-text-secondary">
                  Latest: {indicators.rsi14}
                </span>
              </div>
              <RsiMiniChart data={indicators.rsiSeries} />
            </div>

            <div className="rounded-xl border border-border-subtle bg-bg-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-primary">MACD (12, 26, 9)</span>
                <span className="font-mono text-xs tabular-nums text-text-secondary">
                  MACD: {indicators.macd.macdLine} · Sig: {indicators.macd.signalLine}
                </span>
              </div>
              <MacdMiniChart data={indicators.macd.series} />
            </div>
          </div>
        </section>
      )}

      {/* Historical OHLCV Data Table */}
      <section className="rounded-xl border border-border-subtle bg-bg-card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-border-subtle">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Historical OHLCV Data</h3>
            <p className="text-xs text-text-muted">{filteredAndSortedBars.length} sessions displayed</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
            <input
              type="text"
              value={tableFilter}
              onChange={(e) => {
                setTableFilter(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by date (e.g. 2026-11)..."
              aria-label="Filter historical OHLCV rows by date"
              className="w-full rounded-lg border border-border-subtle bg-bg-main pl-8 pr-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle text-[11px] font-medium text-text-muted">
                {(
                  [
                    ['time', 'Date / Session', 'text-left'],
                    ['open', 'Open', 'text-right'],
                    ['high', 'High', 'text-right'],
                    ['low', 'Low', 'text-right'],
                    ['close', 'Close', 'text-right'],
                    ['volume', 'Volume', 'text-right'],
                  ] as [SortKey, string, string][]
                ).map(([key, label, align]) => (
                  <th key={key} className={`py-2.5 px-4 ${align}`}>
                    <button
                      type="button"
                      onClick={() => toggleSort(key)}
                      className="inline-flex items-center gap-1 hover:text-text-primary transition-colors"
                    >
                      <span>{label}</span>
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60 text-xs font-mono tabular-nums">
              {pagedBars.map((row) => (
                <tr key={row.time} className="hover:bg-bg-elevated/40 transition-colors">
                  <td className="py-2.5 px-4 text-text-secondary whitespace-nowrap">{row.time}</td>
                  <td className="py-2.5 px-4 text-right text-text-primary whitespace-nowrap">
                    {formatCurrency(row.open, stock.currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-text-primary whitespace-nowrap">
                    {formatCurrency(row.high, stock.currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-text-primary whitespace-nowrap">
                    {formatCurrency(row.low, stock.currency)}
                  </td>
                  <td
                    className={`py-2.5 px-4 text-right font-semibold whitespace-nowrap ${
                      row.close >= row.open ? 'text-positive' : 'text-negative'
                    }`}
                  >
                    {formatCurrency(row.close, stock.currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-text-secondary whitespace-nowrap">
                    {formatVolume(row.volume)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-border-subtle text-xs text-text-secondary">
          <span className="font-mono tabular-nums">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1 hover:bg-bg-elevated disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1 hover:bg-bg-elevated disabled:opacity-40 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
