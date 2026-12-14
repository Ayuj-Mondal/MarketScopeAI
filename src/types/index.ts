export type Exchange = 'NSE' | 'BSE' | 'NASDAQ' | 'NYSE';

export type CurrencyCode = 'INR' | 'USD';

export type OverviewTimeframe = '1D' | '1W' | '1M' | '6M' | '1Y';
export type AnalysisTimeframe = '1D' | '5D' | '1M' | '6M' | '1Y' | '5Y';
export type HistoricalInterval = '1d' | '1wk' | '1mo';

export type ForecastHorizon = '1d' | '3d' | '7d' | '15d' | '30d' | '3m' | '6m';

export type ForecastingModelId =
  | 'auto'
  | 'naive'
  | 'seasonal_naive'
  | 'ridge'
  | 'random_forest'
  | 'extra_trees'
  | 'hist_gradient_boosting'
  | 'xgboost'
  | 'lstm'
  | 'arima'
  | 'sarima'
  | 'exp_smoothing'
  | 'prophet';

export type PredictionStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error'
  | 'insufficient_data'
  | 'model_unavailable';

export interface MarketIndex {
  id: string;
  symbol: string;
  name: string;
  region: string;
  value: number;
  change: number;
  changePercent: number;
  currency: CurrencyCode;
  sparkline: number[];
  seriesByTimeframe: Record<OverviewTimeframe, { date: string; value: number }[]>;
}

export interface StockSummary {
  ticker: string;
  name: string;
  exchange: Exchange;
  availableExchanges: Exchange[];
  currency: CurrencyCode;
  sector: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: string;
  dayHigh: number;
  dayLow: number;
  high52W: number;
  low52W: number;
  peRatio: number;
  marketStatus: 'Open' | 'Closed' | 'Pre-Market';
}

export interface OHLCVBar {
  time: string; // YYYY-MM-DD or YYYY-MM-DD HH:mm
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi14: number;
  rsiSeries: { time: string; value: number }[];
  macd: {
    macdLine: number;
    signalLine: number;
    histogram: number;
    series: { time: string; macd: number; signal: number; histogram: number }[];
  };
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
  bollinger: {
    upper: number;
    middle: number;
    lower: number;
    bandwidth: number;
  };
  atr14: number;
  momentum10: number;
  rollingVolatility20: number;
}

export interface MarketInsight {
  id: string;
  category: 'Momentum' | 'Volume' | 'Price Action' | 'Technical';
  ticker: string;
  title: string;
  summary: string;
  signal: 'Bullish' | 'Bearish' | 'Neutral';
  metricLabel: string;
  metricValue: string;
  timestamp: string;
}

export interface ForecastPoint {
  date: string;
  actual?: number;
  predicted?: number;
  lowerBound?: number;
  upperBound?: number;
}

export interface ModelMetricRow {
  modelId: Exclude<ForecastingModelId, 'auto'>;
  modelName: string;
  family: 'Baseline' | 'Linear' | 'Ensemble' | 'Deep Learning' | 'Statistical';
  validationMae: number;
  testMae: number;
  rmse: number;
  smape: number;
  directionalAccuracy: number;
  beatsNaive: boolean;
  isSelected: boolean;
  status: 'Evaluated' | 'Unavailable';
}

export interface PredictionRequest {
  ticker: string;
  exchange: Exchange;
  interval: HistoricalInterval;
  horizon: ForecastHorizon;
  model: ForecastingModelId;
  simulateState?: 'success' | 'error' | 'insufficient_data' | 'model_unavailable';
}

export interface PredictionResult {
  ticker: string;
  exchange: Exchange;
  currency: CurrencyCode;
  horizon: ForecastHorizon;
  horizonLabel: string;
  requestedModel: ForecastingModelId;
  selectedModelId: Exclude<ForecastingModelId, 'auto'>;
  selectedModelName: string;
  naiveBaselineSelected: boolean;
  latestActualClose: number;
  predictedClose: number;
  expectedChange: number;
  expectedChangePercent: number;
  lastDataTimestamp: string;
  series: ForecastPoint[];
  boundaryDate: string;
  modelComparison: ModelMetricRow[];
  explanation: {
    headline: string;
    whySelected: string;
    naiveComparison: string;
    metricsSummary: string;
    walkForwardNotes: string;
  };
  isDemoData: boolean;
}

export type SentimentLabel = 'Positive' | 'Negative' | 'Neutral';

export interface NewsArticle {
  id: string;
  headline: string;
  description: string;
  source: string;
  publishedAt: string;
  ticker: string;
  companyName: string;
  sentiment: SentimentLabel;
  sentimentScore: number; // -1 to 1
  url: string;
}

export interface DailySentimentPoint {
  date: string;
  positive: number;
  neutral: number;
  negative: number;
  avgScore: number;
  stockReturnPct: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface AppSettings {
  theme: 'dark' | 'light';
  defaultExchange: Exchange;
  defaultTimeframe: AnalysisTimeframe;
  defaultHorizon: ForecastHorizon;
  dataMode: 'mock' | 'api';
  apiBaseUrl: string;
  notifications: {
    watchlistAlerts: boolean;
    predictionCompleted: boolean;
    sentimentSpikes: boolean;
  };
  ui: {
    compactTables: boolean;
    showDisclaimerBanner: boolean;
    sidebarCollapsedDefault: boolean;
  };
}

export interface ToastNotification {
  id: string;
  title: string;
  message?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}
