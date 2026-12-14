import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Play,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ForecastChart } from '../components/charts/ForecastChart';
import { ModelComparisonChart } from '../components/charts/ModelComparisonChart';
import { useApp } from '../context/AppContext';
import { FORECAST_MODELS, HORIZON_OPTIONS } from '../data/mockPredictions';
import { MOCK_STOCKS } from '../data/mockStocks';
import { PredictionServiceError, predictionService } from '../services/predictionService';
import {
  Exchange,
  ForecastHorizon,
  ForecastingModelId,
  HistoricalInterval,
  PredictionResult,
  PredictionStatus,
} from '../types';
import {
  formatCurrency,
  formatNumber,
  formatSignedNumber,
  formatSignedPercent,
} from '../utils/format';

const LOADING_STAGES = [
  'Preparing historical data',
  'Evaluating forecasting models',
  'Comparing model performance',
  'Generating forecast',
];

type SimulateOutcome = 'success' | 'error' | 'insufficient_data' | 'model_unavailable';

export default function StockPrediction() {
  const { ticker: paramTicker } = useParams();
  const { settings, pushToast } = useApp();

  const [ticker, setTicker] = useState<string>((paramTicker || 'RELIANCE').toUpperCase());
  const selectedStock = useMemo(
    () => MOCK_STOCKS.find((s) => s.ticker === ticker) || MOCK_STOCKS[0],
    [ticker]
  );

  const [exchange, setExchange] = useState<Exchange>(selectedStock.exchange);
  const [interval, setInterval] = useState<HistoricalInterval>('1d');
  const [horizon, setHorizon] = useState<ForecastHorizon>(settings.defaultHorizon);
  const [model, setModel] = useState<ForecastingModelId>('auto');
  const [simulateOutcome, setSimulateOutcome] = useState<SimulateOutcome>('success');

  const [status, setStatus] = useState<PredictionStatus>('idle');
  const [loadingStage, setLoadingStage] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [result, setResult] = useState<PredictionResult | null>(null);

  // Chart & comparison UI controls
  const [historySlice, setHistorySlice] = useState<'all' | '30' | '15'>('all');
  const [showUncertainty, setShowUncertainty] = useState<boolean>(true);
  const [chartMetric, setChartMetric] = useState<'mae' | 'directional'>('mae');
  const [explanationOpen, setExplanationOpen] = useState<boolean>(true);

  useEffect(() => {
    if (paramTicker) {
      const upper = paramTicker.toUpperCase();
      const found = MOCK_STOCKS.find((s) => s.ticker === upper);
      if (found) {
        setTicker(found.ticker);
        setExchange(found.exchange);
      }
    }
  }, [paramTicker]);

  useEffect(() => {
    setExchange(selectedStock.exchange);
  }, [selectedStock]);

  const handleGenerate = async () => {
    setStatus('loading');
    setLoadingStage(0);
    setErrorMessage('');

    // Staged demonstration animation (does not claim real backend SSE events)
    for (let i = 0; i < LOADING_STAGES.length; i++) {
      setLoadingStage(i);
      await new Promise((r) => setTimeout(r, 340));
    }

    try {
      const res = await predictionService.generatePrediction({
        ticker,
        exchange,
        interval,
        horizon,
        model,
        simulateState: settings.dataMode === 'mock' ? simulateOutcome : undefined,
      });
      setResult(res);
      setStatus('success');
      if (settings.notifications.predictionCompleted) {
        pushToast({
          title: `Forecast ready for ${res.ticker}`,
          message: `Selected model: ${res.selectedModelName} (${res.horizonLabel})`,
          type: 'success',
        });
      }
    } catch (err) {
      if (err instanceof PredictionServiceError) {
        setStatus(err.kind);
        setErrorMessage(err.message);
      } else {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Unexpected forecasting error.');
      }
    }
  };

  const displayedSeries = useMemo(() => {
    if (!result) return [];
    if (historySlice === 'all') return result.series;
    const futurePoints = result.series.filter((p) => p.actual === undefined);
    const actualPoints = result.series.filter((p) => p.actual !== undefined);
    const keepCount = historySlice === '30' ? 30 : 15;
    return [...actualPoints.slice(-keepCount), ...futurePoints];
  }, [result, historySlice]);

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-subtle pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Walk-Forward Forecasting Lab</span>
            <span aria-hidden="true">·</span>
            <span>Experimental ML Comparison</span>
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-text-primary">
            Stock Price Prediction & Model Evaluation
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <ShieldCheck className="h-4 w-4 text-accent-primary shrink-0" />
          <span>Chronological walk-forward validation · Naive baseline benchmarked</span>
        </div>
      </section>

      {/* Main Laboratory Split: Left Configuration Panel + Right Results Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* A. Configuration Panel */}
        <aside className="xl:col-span-4 rounded-xl border border-border-subtle bg-bg-card p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Prediction Configuration</h3>
            <p className="text-xs text-text-muted mt-0.5">
              Select asset, horizon, and model candidate. Try TCS or HDFCBANK to inspect Naive baseline retention.
            </p>
          </div>

          <div className="space-y-4">
            {/* Stock Ticker & Exchange */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label htmlFor="pred-ticker" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Stock Ticker
                </label>
                <select
                  id="pred-ticker"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs sm:text-sm font-medium text-text-primary focus:border-accent-primary focus:outline-none"
                >
                  {MOCK_STOCKS.map((s) => (
                    <option key={s.ticker} value={s.ticker}>
                      {s.ticker} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pred-exchange" className="block text-xs font-medium text-text-secondary mb-1.5">
                  Exchange
                </label>
                <select
                  id="pred-exchange"
                  value={exchange}
                  onChange={(e) => setExchange(e.target.value as Exchange)}
                  className="w-full rounded-lg border border-border-subtle bg-bg-main px-2.5 py-2 text-xs sm:text-sm font-medium text-text-primary focus:border-accent-primary focus:outline-none"
                >
                  {selectedStock.availableExchanges.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Historical Interval */}
            <div>
              <span className="block text-xs font-medium text-text-secondary mb-1.5">
                Historical Data Interval
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-bg-elevated p-1">
                {(
                  [
                    ['1d', 'Daily (1D)'],
                    ['1wk', 'Weekly (1W)'],
                    ['1mo', 'Monthly (1M)'],
                  ] as [HistoricalInterval, string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setInterval(val)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      interval === val
                        ? 'bg-bg-card text-text-primary shadow-sm'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Forecast Horizon */}
            <div>
              <span className="block text-xs font-medium text-text-secondary mb-1.5">Forecast Horizon</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-1.5">
                {HORIZON_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHorizon(opt.id)}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium text-left transition-colors whitespace-nowrap ${
                      horizon === opt.id
                        ? 'border-accent-primary bg-accent-primary/12 text-accent-primary'
                        : 'border-border-subtle bg-bg-main text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Selection */}
            <div>
              <label htmlFor="pred-model" className="block text-xs font-medium text-text-secondary mb-1.5">
                Forecasting Model
              </label>
              <select
                id="pred-model"
                value={model}
                onChange={(e) => setModel(e.target.value as ForecastingModelId)}
                className="w-full rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs sm:text-sm font-medium text-text-primary focus:border-accent-primary focus:outline-none"
              >
                {FORECAST_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.family !== 'Meta' ? `(${m.family})` : ''}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-text-muted leading-relaxed">
                {FORECAST_MODELS.find((m) => m.id === model)?.description}
              </p>
            </div>

            {/* Demo State Tester (Only in Mock Mode) */}
            {settings.dataMode === 'mock' && (
              <div className="pt-2 border-t border-border-subtle">
                <label htmlFor="sim-state" className="block text-[11px] font-medium text-text-muted mb-1.5">
                  Demo State Simulation (UI Testing)
                </label>
                <select
                  id="sim-state"
                  value={simulateOutcome}
                  onChange={(e) => setSimulateOutcome(e.target.value as SimulateOutcome)}
                  className="w-full rounded-lg border border-border-subtle bg-bg-main px-2.5 py-1.5 text-xs text-text-secondary focus:border-accent-primary focus:outline-none"
                >
                  <option value="success">Successful Prediction</option>
                  <option value="error">Simulate API Error</option>
                  <option value="insufficient_data">Simulate Insufficient Data</option>
                  <option value="model_unavailable">Simulate Model Unavailable</option>
                </select>
              </div>
            )}

            {/* Prominent Generate Prediction CTA */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={status === 'loading'}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-accent-primary to-accent-secondary px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              {status === 'loading' ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Running Evaluation...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Generate Prediction</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Right Results Workspace */}
        <div className="xl:col-span-8 space-y-6">
          {/* STATE 1: Initial Idle Configuration */}
          {status === 'idle' && (
            <div className="rounded-xl border border-border-subtle bg-bg-card p-8 sm:p-12 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent-primary/12 text-accent-primary">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <div className="max-w-lg mx-auto space-y-2">
                <h3 className="text-lg font-semibold text-text-primary">Ready to Generate Forecast</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Configure your target stock, historical interval, forecast horizon, and model on the left, then click{' '}
                  <span className="font-semibold text-text-primary">Generate Prediction</span> to run walk-forward
                  evaluation.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2 text-xs text-text-muted">
                <span>Selected: <strong className="text-text-primary font-mono">{ticker}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Horizon: <strong className="text-text-primary">{HORIZON_OPTIONS.find((h) => h.id === horizon)?.label}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Model: <strong className="text-text-primary">{FORECAST_MODELS.find((m) => m.id === model)?.name}</strong></span>
              </div>
            </div>
          )}

          {/* STATE 2: Staged Loading Animation */}
          {status === 'loading' && (
            <div className="rounded-xl border border-border-subtle bg-bg-card p-8 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    Generating Forecast for {ticker} ({exchange})
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    Simulated UI progress sequence · Demo execution pipeline
                  </p>
                </div>
                <RefreshCw className="h-5 w-5 text-accent-primary animate-spin shrink-0" />
              </div>

              <div className="space-y-3">
                {LOADING_STAGES.map((stageLabel, idx) => {
                  const completed = idx < loadingStage;
                  const active = idx === loadingStage;
                  return (
                    <div
                      key={stageLabel}
                      className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-xs sm:text-sm transition-colors ${
                        active
                          ? 'border-accent-primary/60 bg-accent-primary/8 text-text-primary'
                          : completed
                            ? 'border-positive/30 bg-positive/5 text-text-secondary'
                            : 'border-border-subtle bg-bg-main/50 text-text-muted'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4 text-positive shrink-0" />
                      ) : active ? (
                        <RefreshCw className="h-4 w-4 text-accent-primary animate-spin shrink-0" />
                      ) : (
                        <span className="h-4 w-4 rounded-full border border-border-strong shrink-0" />
                      )}
                      <span className="font-medium">
                        {idx + 1}. {stageLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STATE 3 / 4 / 5: Error, Insufficient Data, Model Unavailable */}
          {(status === 'error' || status === 'insufficient_data' || status === 'model_unavailable') && (
            <div className="rounded-xl border border-negative/40 bg-bg-card p-8 space-y-4">
              <div className="flex items-start gap-3">
                {status === 'insufficient_data' ? (
                  <Database className="h-6 w-6 text-warning shrink-0 mt-0.5" />
                ) : status === 'model_unavailable' ? (
                  <AlertTriangle className="h-6 w-6 text-warning shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-negative shrink-0 mt-0.5" />
                )}
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-text-primary">
                    {status === 'insufficient_data'
                      ? 'Insufficient Historical Data'
                      : status === 'model_unavailable'
                        ? 'Selected Model Unavailable'
                        : 'Prediction Service Error'}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{errorMessage}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSimulateOutcome('success');
                    setStatus('idle');
                  }}
                  className="rounded-lg bg-accent-primary px-4 py-2 text-xs font-medium text-white hover:bg-accent-primary/90 transition-colors"
                >
                  Reset to Valid Configuration
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-medium text-text-primary hover:bg-bg-elevated transition-colors"
                >
                  Retry Request
                </button>
              </div>
            </div>
          )}

          {/* STATE 6: Successful Prediction */}
          {status === 'success' && result && (
            <>
              {/* C. Prediction Summary KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl border border-border-subtle bg-bg-card p-3.5">
                  <div className="text-[11px] text-text-muted">Latest Actual Close</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-text-primary">
                    {formatCurrency(result.latestActualClose, result.currency)}
                  </div>
                </div>

                <div className="rounded-xl border border-accent-primary/40 bg-gradient-to-br from-bg-card to-accent-primary/10 p-3.5">
                  <div className="text-[11px] text-accent-primary font-medium">Predicted Close</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-text-primary">
                    {formatCurrency(result.predictedClose, result.currency)}
                  </div>
                </div>

                <div className="rounded-xl border border-border-subtle bg-bg-card p-3.5">
                  <div className="text-[11px] text-text-muted">Expected Change</div>
                  <div
                    className={`mt-1 inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums ${
                      result.expectedChangePercent > 0
                        ? 'text-positive'
                        : result.expectedChangePercent < 0
                          ? 'text-negative'
                          : 'text-text-secondary'
                    }`}
                  >
                    {result.expectedChangePercent > 0 ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : result.expectedChangePercent < 0 ? (
                      <TrendingDown className="h-3.5 w-3.5" />
                    ) : null}
                    <span>{formatSignedPercent(result.expectedChangePercent)}</span>
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-text-muted">
                    {formatSignedNumber(result.expectedChange)}
                  </div>
                </div>

                <div className="rounded-xl border border-border-subtle bg-bg-card p-3.5">
                  <div className="text-[11px] text-text-muted">Selected Model</div>
                  <div className="mt-1 text-xs sm:text-sm font-semibold text-text-primary truncate" title={result.selectedModelName}>
                    {result.selectedModelName}
                  </div>
                  <div className="text-[11px] text-text-muted">
                    {result.naiveBaselineSelected ? 'Baseline preferred' : 'Outperformed Naive'}
                  </div>
                </div>

                <div className="rounded-xl border border-border-subtle bg-bg-card p-3.5">
                  <div className="text-[11px] text-text-muted">Forecast Horizon</div>
                  <div className="mt-1 text-sm font-semibold text-text-primary">{result.horizonLabel}</div>
                  <div className="text-[11px] text-text-muted">{result.exchange}:{result.ticker}</div>
                </div>

                <div className="rounded-xl border border-border-subtle bg-bg-card p-3.5">
                  <div className="text-[11px] text-text-muted">Last Data Timestamp</div>
                  <div className="mt-1 font-mono text-xs font-medium text-text-primary leading-snug">
                    {result.lastDataTimestamp}
                  </div>
                </div>
              </div>

              {/* B. Forecast Chart */}
              <div className="rounded-xl border border-border-subtle bg-bg-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      Actual vs. Forecast Trajectory — {result.ticker}
                    </h3>
                    <p className="text-xs text-text-muted">
                      Dashed blue trajectory shows experimental {result.horizonLabel.toLowerCase()} projection
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUncertainty((v) => !v)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        showUncertainty
                          ? 'border-accent-primary bg-accent-primary/12 text-accent-primary'
                          : 'border-border-subtle text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      Uncertainty Band
                    </button>

                    <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1">
                      {(
                        [
                          ['all', '45D + Forecast'],
                          ['30', '30D + Forecast'],
                          ['15', '15D + Forecast'],
                        ] as ['all' | '30' | '15', string][]
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setHistorySlice(val)}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                            historySlice === val
                              ? 'bg-bg-card text-text-primary shadow-sm'
                              : 'text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <ForecastChart
                  series={displayedSeries}
                  boundaryDate={result.boundaryDate}
                  currency={result.currency}
                  showUncertainty={showUncertainty}
                  modelName={result.selectedModelName}
                />
              </div>

              {/* E. Expandable Model Selection Explanation */}
              <div className="rounded-xl border border-border-subtle bg-bg-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExplanationOpen((o) => !o)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-bg-elevated/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Award className={`h-4.5 w-4.5 shrink-0 ${result.naiveBaselineSelected ? 'text-warning' : 'text-positive'}`} />
                    <div>
                      <div className="text-sm font-semibold text-text-primary">{result.explanation.headline}</div>
                      <div className="text-xs text-text-muted">
                        Walk-forward validation rationale & Naive baseline comparison
                      </div>
                    </div>
                  </div>
                  {explanationOpen ? (
                    <ChevronUp className="h-4 w-4 text-text-secondary shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-text-secondary shrink-0" />
                  )}
                </button>

                {explanationOpen && (
                  <div className="border-t border-border-subtle px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-primary">Why This Model Was Selected</h4>
                      <p className="text-xs text-text-secondary">{result.explanation.whySelected}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-primary">Comparison vs. Naive Baseline</h4>
                      <p className="text-xs text-text-secondary">{result.explanation.naiveComparison}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-primary">What the Metrics Indicate</h4>
                      <p className="text-xs text-text-secondary">{result.explanation.metricsSummary}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-primary">Chronological Validation Protocol</h4>
                      <p className="text-xs text-text-secondary">{result.explanation.walkForwardNotes}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* D. Model Comparison Table & Graphical Comparison */}
              <div className="rounded-xl border border-border-subtle bg-bg-card overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-border-subtle">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-accent-primary" />
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">
                        Model Performance Comparison (Walk-Forward)
                      </h3>
                      <p className="text-xs text-text-muted">
                        Sorted by Validation MAE ascending · Green bar marks selected model
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setChartMetric('mae')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        chartMetric === 'mae'
                          ? 'bg-bg-card text-text-primary shadow-sm'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      MAE Comparison
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMetric('directional')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        chartMetric === 'directional'
                          ? 'bg-bg-card text-text-primary shadow-sm'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      Directional Accuracy
                    </button>
                  </div>
                </div>

                {/* Graphical Chart */}
                <div className="p-5 border-b border-border-subtle">
                  <ModelComparisonChart rows={result.modelComparison} metric={chartMetric} />
                </div>

                {/* Comparison Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border-subtle text-[11px] font-medium text-text-muted">
                        <th className="py-2.5 pl-5 pr-3">Model</th>
                        <th className="py-2.5 px-3 text-right">Validation MAE</th>
                        <th className="py-2.5 px-3 text-right">Test MAE</th>
                        <th className="py-2.5 px-3 text-right">RMSE</th>
                        <th className="py-2.5 px-3 text-right">SMAPE</th>
                        <th className="py-2.5 px-3 text-right">Dir. Accuracy</th>
                        <th className="py-2.5 pl-3 pr-5 text-right">Selection Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle/60 text-xs">
                      {result.modelComparison.map((row) => (
                        <tr
                          key={row.modelId}
                          className={
                            row.isSelected
                              ? 'bg-accent-primary/10'
                              : 'hover:bg-bg-elevated/40 transition-colors'
                          }
                        >
                          <td className="py-3 pl-5 pr-3 whitespace-nowrap">
                            <div className="font-semibold text-text-primary">{row.modelName}</div>
                            <div className="text-[11px] text-text-muted">{row.family}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-text-primary whitespace-nowrap">
                            {row.status === 'Evaluated' ? formatNumber(row.validationMae) : '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-text-primary whitespace-nowrap">
                            {row.status === 'Evaluated' ? formatNumber(row.testMae) : '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-text-secondary whitespace-nowrap">
                            {row.status === 'Evaluated' ? formatNumber(row.rmse) : '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-text-secondary whitespace-nowrap">
                            {row.status === 'Evaluated' ? `${row.smape.toFixed(2)}%` : '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-text-secondary whitespace-nowrap">
                            {row.status === 'Evaluated' ? `${row.directionalAccuracy.toFixed(1)}%` : '—'}
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            {row.status === 'Unavailable' ? (
                              <span className="text-text-muted">Unavailable</span>
                            ) : row.isSelected ? (
                              <span className="font-semibold text-positive">Selected</span>
                            ) : row.modelId === 'naive' ? (
                              <span className="text-text-secondary">Baseline</span>
                            ) : row.beatsNaive ? (
                              <span className="text-accent-primary">Beats Naive</span>
                            ) : (
                              <span className="text-text-muted">Rejected (≤ Naive)</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
