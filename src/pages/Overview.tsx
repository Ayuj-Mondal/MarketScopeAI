import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { PerformanceAreaChart } from '../components/charts/PerformanceAreaChart';
import { SparklineChart } from '../components/charts/SparklineChart';
import { Modal } from '../components/common/Modal';
import { useApp } from '../context/AppContext';
import { stockService } from '../services/stockService';
import { MarketIndex, MarketInsight, OverviewTimeframe, StockSummary } from '../types';
import {
  formatCurrency,
  formatNumber,
  formatSignedNumber,
  formatSignedPercent,
  formatVolume,
} from '../utils/format';

const OVERVIEW_TIMEFRAMES: OverviewTimeframe[] = ['1D', '1W', '1M', '6M', '1Y'];

export default function Overview() {
  const navigate = useNavigate();
  const { watchlist, addToWatchlist, removeFromWatchlist, settings } = useApp();

  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [stocks, setStocks] = useState<StockSummary[]>([]);
  const [insights, setInsights] = useState<MarketInsight[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedIndexId, setSelectedIndexId] = useState<string>('nifty50');
  const [timeframe, setTimeframe] = useState<OverviewTimeframe>('1M');

  const [watchlistFilter, setWatchlistFilter] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const [idxData, stockData, insightData] = await Promise.all([
          stockService.getMarketIndices(),
          stockService.getAllStocks(),
          stockService.getMarketInsights(),
        ]);
        if (!mounted) return;
        setIndices(idxData);
        setStocks(stockData);
        setInsights(insightData);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [settings.dataMode]);

  const activeIndex = useMemo(
    () => indices.find((i) => i.id === selectedIndexId) || indices[0],
    [indices, selectedIndexId]
  );

  const topGainers = useMemo(
    () => [...stocks].filter((s) => s.changePercent > 0).sort((a, b) => b.changePercent - a.changePercent).slice(0, 5),
    [stocks]
  );

  const topLosers = useMemo(
    () => [...stocks].filter((s) => s.changePercent < 0).sort((a, b) => a.changePercent - b.changePercent).slice(0, 5),
    [stocks]
  );

  const watchlistStocks = useMemo(() => {
    const q = watchlistFilter.trim().toLowerCase();
    return watchlist
      .map((t) => stocks.find((s) => s.ticker === t))
      .filter((s): s is StockSummary => Boolean(s))
      .filter((s) => !q || s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
  }, [watchlist, stocks, watchlistFilter]);

  const modalCandidates = useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    return stocks.filter(
      (s) =>
        !q ||
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.exchange.toLowerCase().includes(q)
    );
  }, [stocks, modalSearch]);

  if (loading && indices.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-xl border border-border-subtle bg-bg-card animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-xl border border-border-subtle bg-bg-card animate-pulse" />
          ))}
        </div>
        <div className="h-96 rounded-xl border border-border-subtle bg-bg-card animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* A. Welcome Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary text-balance">
            Good afternoon, welcome to MarketScope AI
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-text-secondary">
            Your intelligent workspace for market analysis and stock forecasting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs text-text-secondary">
            <Clock className="h-3.5 w-3.5 text-positive shrink-0" />
            <span>NSE Open · US Pre-Market</span>
            <span className="text-text-muted" aria-hidden="true">·</span>
            <span className="text-text-muted">Demo Data</span>
          </div>
          <Link
            to="/prediction"
            className="inline-flex items-center gap-2 rounded-lg bg-accent-primary px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-accent-primary/90 transition-colors whitespace-nowrap"
          >
            <span>Open Forecast Lab</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* B. Market Overview — 4 Index Cards */}
      <section aria-label="Market Indices Overview">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-text-primary">Market Overview</h3>
          <span className="text-xs text-text-muted">Demonstration index snapshots · Click card to inspect</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {indices.map((idx) => {
            const positive = idx.changePercent >= 0;
            const isSelected = activeIndex?.id === idx.id;

            return (
              <button
                key={idx.id}
                type="button"
                onClick={() => setSelectedIndexId(idx.id)}
                className={`text-left rounded-xl border bg-bg-card p-4 transition-all duration-150 hover:-translate-y-0.5 ${
                  isSelected
                    ? 'border-accent-primary ring-1 ring-accent-primary/40'
                    : 'border-border-subtle hover:border-border-strong'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-text-muted truncate">{idx.region} · Demo</div>
                    <div className="mt-0.5 text-sm font-semibold text-text-primary truncate">{idx.symbol}</div>
                  </div>
                  <SparklineChart data={idx.sparkline} positive={positive} />
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                  <span className="text-lg font-bold text-text-primary">
                    {idx.currency === 'INR' ? '₹' : '$'}
                    {formatNumber(idx.value, 2)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      positive ? 'text-positive' : 'text-negative'
                    }`}
                  >
                    {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                    <span>{formatSignedPercent(idx.changePercent)}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* C. Market Performance Chart + E. Watchlist Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Large Interactive Market Performance Chart */}
        <div className="xl:col-span-8 rounded-xl border border-border-subtle bg-bg-card p-5 flex flex-col justify-between">
          {activeIndex && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <span>{activeIndex.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeIndex.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>Demo Series</span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-3 font-mono tabular-nums">
                    <span className="text-2xl font-bold text-text-primary">
                      {activeIndex.currency === 'INR' ? '₹' : '$'}
                      {formatNumber(activeIndex.value, 2)}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        activeIndex.changePercent >= 0 ? 'text-positive' : 'text-negative'
                      }`}
                    >
                      {formatSignedNumber(activeIndex.change, 2)} ({formatSignedPercent(activeIndex.changePercent)})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1 self-start sm:self-auto">
                  {OVERVIEW_TIMEFRAMES.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        timeframe === tf
                          ? 'bg-accent-primary text-white'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              <PerformanceAreaChart
                data={activeIndex.seriesByTimeframe[timeframe]}
                currency={activeIndex.currency}
                positive={activeIndex.changePercent >= 0}
                indexName={activeIndex.symbol}
              />
            </>
          )}
        </div>

        {/* E. Functional Watchlist */}
        <div className="xl:col-span-4 rounded-xl border border-border-subtle bg-bg-card p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Watchlist</h3>
              <p className="text-xs text-text-muted">Saved locally · {watchlist.length} tracked</p>
            </div>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-primary hover:border-accent-primary transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Stock</span>
            </button>
          </div>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
            <input
              type="text"
              value={watchlistFilter}
              onChange={(e) => setWatchlistFilter(e.target.value)}
              placeholder="Filter watchlist..."
              aria-label="Filter watchlist"
              className="w-full rounded-lg border border-border-subtle bg-bg-main pl-8 pr-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
            />
          </div>

          <div className="flex-1 divide-y divide-border-subtle/70 overflow-y-auto max-h-[300px]">
            {watchlistStocks.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-xs text-text-secondary">
                  {watchlist.length === 0 ? 'Your watchlist is empty.' : 'No stocks match your filter.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setWatchlistFilter('');
                    setAddModalOpen(true);
                  }}
                  className="mt-2 text-xs font-medium text-accent-primary hover:underline"
                >
                  Browse demo stocks
                </button>
              </div>
            ) : (
              watchlistStocks.map((stock) => {
                const pos = stock.changePercent >= 0;
                return (
                  <div
                    key={stock.ticker}
                    className="flex items-center justify-between gap-2 py-2.5 group"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/analysis/${stock.ticker}`)}
                      className="min-w-0 flex-1 text-left hover:opacity-85 transition-opacity"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-text-primary group-hover:text-accent-primary transition-colors">
                          {stock.ticker}
                        </span>
                        <span className="text-[11px] text-text-muted">{stock.exchange}</span>
                      </div>
                      <p className="text-xs text-text-secondary truncate">{stock.name}</p>
                    </button>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xs font-medium text-text-primary">
                          {formatCurrency(stock.price, stock.currency)}
                        </div>
                        <div className={`text-[11px] ${pos ? 'text-positive' : 'text-negative'}`}>
                          {formatSignedPercent(stock.changePercent)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromWatchlist(stock.ticker)}
                        aria-label={`Remove ${stock.ticker} from watchlist`}
                        className="rounded p-1 text-text-muted hover:bg-bg-elevated hover:text-negative transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* D. Top Gainers and Top Losers */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers */}
        <div className="rounded-xl border border-border-subtle bg-bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-positive" />
              <h3 className="text-sm font-semibold text-text-primary">Top Gainers</h3>
            </div>
            <span className="text-xs text-text-muted">Demo session leaders</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle text-[11px] font-medium text-text-muted">
                  <th className="py-2.5 pl-5 pr-3">Symbol</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3 text-right">Last Price</th>
                  <th className="py-2.5 px-3 text-right">Change</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60 text-xs">
                {topGainers.map((s) => (
                  <tr
                    key={s.ticker}
                    onClick={() => navigate(`/analysis/${s.ticker}`)}
                    className="cursor-pointer hover:bg-bg-elevated/50 transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3 font-mono font-semibold text-text-primary whitespace-nowrap">
                      {s.ticker}
                    </td>
                    <td className="py-3 px-3 text-text-secondary max-w-[160px] truncate">{s.name}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-text-primary whitespace-nowrap">
                      {formatCurrency(s.price, s.currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-positive whitespace-nowrap">
                      {formatSignedPercent(s.changePercent)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-mono tabular-nums text-text-secondary whitespace-nowrap">
                      {formatVolume(s.volume)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Losers */}
        <div className="rounded-xl border border-border-subtle bg-bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-negative" />
              <h3 className="text-sm font-semibold text-text-primary">Top Losers</h3>
            </div>
            <span className="text-xs text-text-muted">Demo session decliners</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle text-[11px] font-medium text-text-muted">
                  <th className="py-2.5 pl-5 pr-3">Symbol</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3 text-right">Last Price</th>
                  <th className="py-2.5 px-3 text-right">Change</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60 text-xs">
                {topLosers.map((s) => (
                  <tr
                    key={s.ticker}
                    onClick={() => navigate(`/analysis/${s.ticker}`)}
                    className="cursor-pointer hover:bg-bg-elevated/50 transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3 font-mono font-semibold text-text-primary whitespace-nowrap">
                      {s.ticker}
                    </td>
                    <td className="py-3 px-3 text-text-secondary max-w-[160px] truncate">{s.name}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-text-primary whitespace-nowrap">
                      {formatCurrency(s.price, s.currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-negative whitespace-nowrap">
                      {formatSignedPercent(s.changePercent)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-mono tabular-nums text-text-secondary whitespace-nowrap">
                      {formatVolume(s.volume)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* F. AI Market Insights */}
      <section aria-label="AI Market Insights">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent-secondary" />
            <h3 className="text-sm font-semibold text-text-primary">AI Market Insights</h3>
          </div>
          <span className="text-xs text-text-muted">Simulated analytical observations for demonstration</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {insights.map((ins) => {
            const isBull = ins.signal === 'Bullish';
            const isBear = ins.signal === 'Bearish';
            return (
              <div
                key={ins.id}
                className="flex flex-col justify-between rounded-xl border border-border-subtle bg-gradient-to-b from-bg-card to-bg-elevated/40 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                    <span>
                      {ins.category} · <span className="font-mono font-semibold text-text-primary">{ins.ticker}</span>
                    </span>
                    <span
                      className={`font-medium ${
                        isBull ? 'text-positive' : isBear ? 'text-negative' : 'text-text-secondary'
                      }`}
                    >
                      {ins.signal}
                    </span>
                  </div>
                  <h4 className="mt-2 text-sm font-semibold text-text-primary leading-snug">{ins.title}</h4>
                  <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">{ins.summary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-border-subtle/70 flex items-center justify-between text-xs">
                  <div className="font-mono tabular-nums">
                    <span className="text-text-muted">{ins.metricLabel}: </span>
                    <span className="font-semibold text-text-primary">{ins.metricValue}</span>
                  </div>
                  <Link
                    to={`/analysis/${ins.ticker}`}
                    className="font-medium text-accent-primary hover:underline whitespace-nowrap"
                  >
                    Inspect →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add to Watchlist Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Stock to Watchlist"
        description="Select a demonstration ticker to persist in your local watchlist."
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              value={modalSearch}
              onChange={(e) => setModalSearch(e.target.value)}
              placeholder="Search symbol or company (e.g. RELIANCE, AAPL)..."
              className="w-full rounded-lg border border-border-subtle bg-bg-main pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
            />
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle/60 border border-border-subtle rounded-lg">
            {modalCandidates.map((stock) => {
              const tracked = watchlist.includes(stock.ticker);
              return (
                <div key={stock.ticker} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-text-primary">{stock.ticker}</span>
                      <span className="text-[11px] text-text-muted">{stock.exchange}</span>
                    </div>
                    <p className="text-xs text-text-secondary truncate">{stock.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (tracked ? removeFromWatchlist(stock.ticker) : addToWatchlist(stock.ticker))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      tracked
                        ? 'border border-border-subtle text-text-secondary hover:text-negative hover:border-negative/50'
                        : 'bg-accent-primary text-white hover:bg-accent-primary/90'
                    }`}
                  >
                    {tracked ? 'Remove' : 'Add'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
}
