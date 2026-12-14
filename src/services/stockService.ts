import {
  computeTechnicalIndicators,
  generateOHLCV,
  MOCK_INDICES,
  MOCK_INSIGHTS,
  MOCK_STOCKS,
} from '../data/mockStocks';
import {
  AnalysisTimeframe,
  Exchange,
  MarketIndex,
  MarketInsight,
  OHLCVBar,
  StockSummary,
  TechnicalIndicators,
} from '../types';
import { apiRequest, getApiConfig } from './api';

export const stockService = {
  async getMarketIndices(): Promise<MarketIndex[]> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      return apiRequest<MarketIndex[]>('/market/indices');
    }
    return MOCK_INDICES;
  },

  async getAllStocks(): Promise<StockSummary[]> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      return apiRequest<StockSummary[]>('/stocks');
    }
    return MOCK_STOCKS;
  },

  async searchStocks(query: string): Promise<StockSummary[]> {
    const q = query.trim().toLowerCase();
    const { mode } = getApiConfig();
    if (mode === 'api') {
      return apiRequest<StockSummary[]>(`/stocks/search?q=${encodeURIComponent(q)}`);
    }
    if (!q) return MOCK_STOCKS;
    return MOCK_STOCKS.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q)
    );
  },

  async getStockSummary(ticker: string, exchange?: Exchange): Promise<StockSummary> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      const qs = exchange ? `?exchange=${encodeURIComponent(exchange)}` : '';
      return apiRequest<StockSummary>(`/stocks/${encodeURIComponent(ticker)}${qs}`);
    }
    const found = MOCK_STOCKS.find((s) => s.ticker.toUpperCase() === ticker.toUpperCase()) || MOCK_STOCKS[0];
    if (exchange && found.availableExchanges.includes(exchange)) {
      return { ...found, exchange };
    }
    return found;
  },

  async getHistoricalOHLCV(
    ticker: string,
    timeframe: AnalysisTimeframe,
    exchange?: Exchange
  ): Promise<OHLCVBar[]> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      const qs = new URLSearchParams({ timeframe, ...(exchange ? { exchange } : {}) });
      return apiRequest<OHLCVBar[]>(`/stocks/${encodeURIComponent(ticker)}/history?${qs.toString()}`);
    }
    return generateOHLCV(ticker.toUpperCase(), timeframe, exchange);
  },

  async getTechnicalIndicators(
    ticker: string,
    timeframe: AnalysisTimeframe,
    exchange?: Exchange
  ): Promise<TechnicalIndicators> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      const qs = new URLSearchParams({ timeframe, ...(exchange ? { exchange } : {}) });
      return apiRequest<TechnicalIndicators>(`/stocks/${encodeURIComponent(ticker)}/indicators?${qs.toString()}`);
    }
    const bars = generateOHLCV(ticker.toUpperCase(), timeframe, exchange);
    return computeTechnicalIndicators(bars);
  },

  async getMarketInsights(): Promise<MarketInsight[]> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      return apiRequest<MarketInsight[]>('/market/insights');
    }
    return MOCK_INSIGHTS;
  },
};
