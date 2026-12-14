import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart2,
  BookOpen,
  BrainCircuit,
  CandlestickChart,
  ChevronDown,
  ChevronUp,
  Compass,
  Newspaper,
} from 'lucide-react';

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: 'Why can the Naive baseline outperform LSTM or XGBoost?',
    a: 'Financial price series contain high short-term noise. Complex models often fit noise in training windows, causing higher out-of-sample error. When a candidate model fails to beat the Naive random-walk baseline under chronological walk-forward validation, MarketScope AI honestly retains Naive as the preferred option.',
  },
  {
    q: 'Does News Sentiment automatically alter the Stock Prediction chart?',
    a: 'No. In MarketScope AI, News & Sentiment is a separate analytical module. Keeping textual sentiment decoupled allows you to study headline polarity alongside price behavior without obscuring pure time-series model benchmarks.',
  },
  {
    q: 'How is data leakage prevented during model comparison?',
    a: 'All models are evaluated using chronological walk-forward validation rather than random train/test shuffling. Training scalers and lag features are computed strictly from past sessions prior to each forecast fold.',
  },
  {
    q: 'Are the prices shown right now live exchange feeds?',
    a: 'No. In frontend demonstration mode, prices, OHLCV bars, forecasts, and news items are realistic static/deterministic demonstration datasets. Connecting the FastAPI backend via Settings enables live API integration.',
  },
];

export default function HelpTutorials() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeSection, setActiveSection] = useState<string>('getting-started');

  const sections = [
    { id: 'getting-started', label: 'Getting Started', icon: Compass },
    { id: 'stock-analysis', label: 'Using Stock Analysis', icon: CandlestickChart },
    { id: 'indicators', label: 'Technical Indicators', icon: Activity },
    { id: 'ml-models', label: 'Machine Learning Models', icon: BrainCircuit },
    { id: 'predictions', label: 'Stock Predictions', icon: BarChart2 },
    { id: 'metrics', label: 'Evaluation Metrics', icon: BookOpen },
    { id: 'sentiment', label: 'News Sentiment Analysis', icon: Newspaper },
    { id: 'limitations', label: 'System Limitations', icon: AlertTriangle },
  ];

  const scrollTo = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sticky Knowledge Center Nav */}
      <aside className="lg:col-span-3 rounded-xl border border-border-subtle bg-bg-card p-4 lg:sticky lg:top-22 space-y-1">
        <div className="px-2 pb-2 text-xs font-semibold text-text-primary">Knowledge Centre</div>
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollTo(sec.id)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors text-left ${
                activeSection === sec.id
                  ? 'bg-accent-primary/14 text-accent-primary'
                  : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-6">
        {/* 1. Getting Started */}
        <section id="getting-started" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">1. Getting Started with MarketScope AI</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            MarketScope AI is an academic financial analytics platform structured around three primary workflows:
          </p>
          <ol className="list-decimal list-inside space-y-1.5 text-sm text-text-secondary">
            <li>
              <strong className="text-text-primary">Overview:</strong> Monitor major Indian and US indices, track top
              movers, and maintain your local watchlist.
            </li>
            <li>
              <strong className="text-text-primary">Stock Analysis:</strong> Inspect interactive candlestick charts,
              technical oscillators, and sortable historical OHLCV tables.
            </li>
            <li>
              <strong className="text-text-primary">Stock Prediction:</strong> Generate horizon forecasts and compare
              12 statistical, linear, ensemble, and deep learning models against a Naive baseline.
            </li>
          </ol>
        </section>

        {/* 2. Using Stock Analysis */}
        <section id="stock-analysis" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">2. Using Stock Analysis</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Use the global search bar or the Stock Analysis search box to switch between tickers (e.g., RELIANCE, TCS,
            INFY, HDFCBANK, AAPL, MSFT, GOOGL, NVDA). Toggle chart types (Candlestick, Area, Line), overlay moving
            averages or Bollinger Bands, zoom/pan directly on the TradingView canvas, and sort or paginate historical
            sessions below the chart.
          </p>
          <Link to="/analysis/RELIANCE" className="inline-block text-xs font-medium text-accent-primary hover:underline">
            Open Stock Analysis Terminal →
          </Link>
        </section>

        {/* 3. Technical Indicators */}
        <section id="indicators" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">3. Understanding Technical Indicators</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-text-secondary">
            <div className="rounded-lg border border-border-subtle bg-bg-main p-4 space-y-1">
              <div className="font-semibold text-text-primary">RSI (14) — Momentum Oscillator</div>
              <p>Measures recent gain vs. loss velocity on a 0–100 scale. Readings above 70 suggest overbought momentum; below 30 suggest oversold conditions.</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-main p-4 space-y-1">
              <div className="font-semibold text-text-primary">MACD (12, 26, 9) — Trend Convergence</div>
              <p>Compares 12-period and 26-period exponential moving averages alongside a 9-period signal line and histogram.</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-main p-4 space-y-1">
              <div className="font-semibold text-text-primary">SMA & EMA — Moving Averages</div>
              <p>Simple Moving Averages weight all sessions equally; Exponential Moving Averages respond faster to recent closing prices.</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-main p-4 space-y-1">
              <div className="font-semibold text-text-primary">Bollinger Bands, ATR & Volatility</div>
              <p>Bollinger Bands wrap ±2 standard deviations around SMA(20). ATR(14) measures average intraday range, while Rolling Volatility annualizes 20-day return dispersion.</p>
            </div>
          </div>
        </section>

        {/* 4. Machine Learning Models */}
        <section id="ml-models" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">4. Machine Learning & Statistical Models</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-text-secondary">
            <div>
              <strong className="text-text-primary">Baselines (Naive, Seasonal Naive):</strong> Benchmark forecasts carrying forward the latest close or seasonal cycle.
            </div>
            <div>
              <strong className="text-text-primary">Linear (Ridge Regression):</strong> L2-penalized regression over lagged returns and technical ratios.
            </div>
            <div>
              <strong className="text-text-primary">Tree Ensembles (Random Forest, Extra Trees, HistGB, XGBoost):</strong> Capture non-linear feature thresholds across engineered tabular lags.
            </div>
            <div>
              <strong className="text-text-primary">Deep & Statistical (LSTM, ARIMA, SARIMA, Exp. Smoothing, Prophet):</strong> Sequence neural networks and classical/additive time-series models.
            </div>
          </div>
        </section>

        {/* 5. Understanding Stock Predictions & Walk-Forward Diagram */}
        <section id="predictions" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-text-primary">5. Understanding Stock Predictions & Walk-Forward Validation</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Unlike standard tabular ML where rows are randomly shuffled, financial forecasting requires{' '}
            <strong className="text-text-primary">chronological walk-forward validation</strong>. Models train strictly
            on past observations and are scored on subsequent unseen windows:
          </p>

          {/* Clean Inline SVG Walk-Forward Diagram */}
          <div className="rounded-lg border border-border-subtle bg-bg-main p-4 overflow-x-auto">
            <svg viewBox="0 0 640 135" className="w-full min-w-[460px] h-auto" role="img" aria-label="Chronological walk-forward validation folds diagram">
              <text x="10" y="20" fill="currentColor" className="text-[11px] fill-text-secondary font-medium">
                Fold 1
              </text>
              <rect x="70" y="8" width="180" height="18" rx="4" fill="#3987FF" fillOpacity="0.8" />
              <rect x="256" y="8" width="60" height="18" rx="4" fill="#8B5CF6" fillOpacity="0.85" />
              <text x="125" y="21" fill="#FFFFFF" className="text-[10px] font-medium">Train</text>
              <text x="272" y="21" fill="#FFFFFF" className="text-[10px] font-medium">Val</text>

              <text x="10" y="54" fill="currentColor" className="text-[11px] fill-text-secondary font-medium">
                Fold 2
              </text>
              <rect x="70" y="42" width="246" height="18" rx="4" fill="#3987FF" fillOpacity="0.8" />
              <rect x="322" y="42" width="60" height="18" rx="4" fill="#8B5CF6" fillOpacity="0.85" />
              <text x="170" y="55" fill="#FFFFFF" className="text-[10px] font-medium">Expanding Train Window</text>
              <text x="338" y="55" fill="#FFFFFF" className="text-[10px] font-medium">Val</text>

              <text x="10" y="88" fill="currentColor" className="text-[11px] fill-text-secondary font-medium">
                Test Split
              </text>
              <rect x="70" y="76" width="312" height="18" rx="4" fill="#3987FF" fillOpacity="0.8" />
              <rect x="388" y="76" width="90" height="18" rx="4" fill="#22C55E" fillOpacity="0.85" />
              <rect x="484" y="76" width="120" height="18" rx="4" fill="none" stroke="#3987FF" strokeDasharray="4 3" />
              <text x="200" y="89" fill="#FFFFFF" className="text-[10px] font-medium">Full In-Sample History</text>
              <text x="405" y="89" fill="#FFFFFF" className="text-[10px] font-medium">Out-of-Sample</text>
              <text x="502" y="89" fill="#3987FF" className="text-[10px] font-medium">Future Forecast</text>

              <line x1="70" y1="114" x2="604" y2="114" stroke="#64748B" strokeWidth="1" />
              <text x="70" y="129" fill="#94A3B8" className="text-[10px]">t = 0 (Past)</text>
              <text x="455" y="129" fill="#94A3B8" className="text-[10px]">Latest Close</text>
              <text x="565" y="129" fill="#94A3B8" className="text-[10px]">Horizon</text>
            </svg>
          </div>
        </section>

        {/* 6. Evaluation Metrics */}
        <section id="metrics" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">6. Evaluation Metrics Explained</h2>
          <div className="space-y-2.5 text-xs sm:text-sm text-text-secondary leading-relaxed">
            <p>
              <strong className="text-text-primary">MAE (Mean Absolute Error):</strong> Average absolute currency
              difference between predicted and actual prices. Lower is better and easy to read directly in ₹ or $.
            </p>
            <p>
              <strong className="text-text-primary">RMSE (Root Mean Squared Error):</strong> Square root of average
              squared errors. Penalizes large forecast misses much more strongly than MAE.
            </p>
            <p>
              <strong className="text-text-primary">SMAPE (Symmetric Mean Absolute Percentage Error):</strong> Percentage
              error bounded between 0% and 200%, allowing fair comparison across differently priced stocks.
            </p>
            <p>
              <strong className="text-text-primary">Directional Accuracy:</strong> Percentage of sessions where the
              model correctly predicted whether the price moved up or down relative to the prior close (50% = coin flip).
            </p>
            <p>
              <strong className="text-text-primary">Forecast Bias:</strong> Systematic tendency of a model to
              consistently over-predict (positive bias) or under-predict (negative bias) future closing prices.
            </p>
          </div>
        </section>

        {/* 7 & 8. Sentiment & Limitations */}
        <section id="sentiment" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">7. News Sentiment Analysis</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Headlines are categorized as Positive, Neutral, or Negative with a continuous score in [-1, +1]. Remember:
            observing positive news alongside rising returns does not establish causation, and sentiment is kept separate
            from the time-series forecasting models.
          </p>
        </section>

        <section id="limitations" className="rounded-xl border border-border-subtle bg-bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold text-text-primary">8. System Limitations</h2>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-text-secondary">
            <li>Equity prices react to unanticipated macroeconomic, earnings, and geopolitical shocks not visible in historical OHLCV series.</li>
            <li>Uncertainty intervals widen with forecast horizon and reflect statistical residual dispersion, not guaranteed bounds.</li>
            <li>Experimental academic platform — never use generated forecasts for real trading or financial decisions.</li>
          </ul>
        </section>

        {/* Expandable FAQs */}
        <section className="rounded-xl border border-border-subtle bg-bg-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border-subtle">
            <h2 className="text-base font-bold text-text-primary">Frequently Asked Questions</h2>
          </div>
          <div className="divide-y divide-border-subtle">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-bg-elevated/40 transition-colors"
                  >
                    <span className="text-sm font-medium text-text-primary">{item.q}</span>
                    {open ? (
                      <ChevronUp className="h-4 w-4 text-text-secondary shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-text-secondary shrink-0" />
                    )}
                  </button>
                  {open && (
                    <div className="px-6 pb-4 text-xs sm:text-sm text-text-secondary leading-relaxed">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
