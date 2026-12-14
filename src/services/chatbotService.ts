import { MOCK_INDICES, MOCK_STOCKS } from '../data/mockStocks';
import { apiRequest, getApiConfig } from './api';

export interface ChatbotReply {
  reply: string;
  isDemo: boolean;
}

function buildDemoReply(prompt: string): string {
  const q = prompt.toLowerCase();

  if (q.includes('reliance')) {
    const rel = MOCK_STOCKS.find((s) => s.ticker === 'RELIANCE')!;
    return (
      `Demonstration Analysis — RELIANCE (NSE)\n\n` +
      `• Demo Reference Price: ₹${rel.price.toFixed(2)} (+${rel.changePercent.toFixed(2)}% in demo snapshot)\n` +
      `• Trend Context: Price is trading above its 20-day moving average with elevated volume activity (1.42x rolling mean in our demo feed).\n` +
      `• Forecasting Note: In the Stock Prediction lab, gradient-boosted tree ensembles (XGBoost) currently show lower walk-forward MAE than the Naive baseline on medium horizons, though all predictions remain experimental.\n\n` +
      `Note: This is a simulated academic demonstration response, not live market data or investment advice.`
    );
  }

  if (q.includes('today') || q.includes('market movement')) {
    const nifty = MOCK_INDICES[0];
    const nasdaq = MOCK_INDICES[2];
    return (
      `Demonstration Market Summary\n\n` +
      `• Indian Benchmarks (Demo): ${nifty.symbol} is at ${nifty.value.toLocaleString('en-IN')} (+${nifty.changePercent}%), supported by energy and banking names.\n` +
      `• US Benchmarks (Demo): ${nasdaq.symbol} stands at ${nasdaq.value.toLocaleString('en-US')} (${nasdaq.changePercent}%), reflecting mixed mega-cap tech rotation.\n` +
      `• Key Observation: Large-cap dispersion remains moderate; check the Overview and News & Sentiment tabs to inspect sector movers.\n\n` +
      `Note: Figures shown are static demonstration data for interface testing rather than live exchange feeds.`
    );
  }

  if (q.includes('rsi')) {
    return (
      `Relative Strength Index (RSI)\n\n` +
      `RSI is a momentum oscillator ranging from 0 to 100 that measures the speed and magnitude of recent price changes over a lookback window (commonly 14 trading sessions).\n\n` +
      `• Above 70: Often interpreted as overbought conditions (strong upward momentum that may consolidate).\n` +
      `• Below 30: Often interpreted as oversold conditions.\n` +
      `• 40–60 Zone: Neutral or range-bound momentum.\n\n` +
      `In MarketScope AI's Stock Analysis terminal, RSI(14) is computed directly from the displayed OHLCV series and can also serve as a lagged feature for regression and tree-based models.`
    );
  }

  if (q.includes('lstm') && q.includes('random forest')) {
    return (
      `LSTM vs. Random Forest for Stock Forecasting\n\n` +
      `• Random Forest: An ensemble of decision trees trained on tabular lag features (past returns, rolling volatility, RSI, SMA ratios). It handles non-linear feature interactions well, requires little sequence tuning, and is relatively resistant to isolated outliers.\n` +
      `• LSTM (Long Short-Term Memory): A recurrent neural network architecture designed to learn temporal order directly across sequences. While expressive on long, stationary series, LSTMs have many parameters and can easily overfit limited daily equity datasets.\n\n` +
      `Because financial return series have low signal-to-noise ratios, MarketScope AI compares both against the Naive baseline via chronological walk-forward validation before selecting a winner.`
    );
  }

  if (q.includes('rmse') || q.includes('mae') || q.includes('smape')) {
    return (
      `Understanding RMSE and Forecast Error Metrics\n\n` +
      `• RMSE (Root Mean Squared Error): Square root of the average squared forecast errors. Because errors are squared before averaging, RMSE penalizes large forecast misses more heavily than MAE.\n` +
      `• MAE (Mean Absolute Error): Average absolute difference between predicted and actual prices in currency units—easy to interpret directly.\n` +
      `• SMAPE (Symmetric Mean Absolute Percentage Error): Scale-independent percentage error, useful for comparing stocks trading at very different price levels.\n\n` +
      `You can inspect interactive examples of each metric inside the Help & Tutorials section.`
    );
  }

  if (q.includes('naive')) {
    return (
      `Why the Naive Model Is Sometimes Better\n\n` +
      `The Naive (random-walk) forecast predicts that tomorrow's closing price equals today's closing price. Under the weak-form Efficient Market Hypothesis, daily price changes are close to unpredictable noise.\n\n` +
      `When a complex ML model (like LSTM or XGBoost) overfits historical fluctuations in training folds, its out-of-sample error rises above the Naive benchmark. MarketScope AI enforces chronological walk-forward validation: if no candidate beats Naive on validation and test MAE, Naive is honestly selected as the preferred model.`
    );
  }

  const matchedStock = MOCK_STOCKS.find(
    (s) => q.includes(s.ticker.toLowerCase()) || q.includes(s.name.toLowerCase().split(' ')[0])
  );
  if (matchedStock) {
    const sign = matchedStock.changePercent >= 0 ? '+' : '';
    return (
      `Demonstration Snapshot — ${matchedStock.ticker} (${matchedStock.exchange})\n\n` +
      `• Company: ${matchedStock.name} (${matchedStock.sector})\n` +
      `• Demo Price: ${matchedStock.currency === 'INR' ? '₹' : '$'}${matchedStock.price.toFixed(2)} (${sign}${matchedStock.changePercent.toFixed(2)}%)\n` +
      `• Next Steps: Open Stock Analysis for interactive candlesticks and technical indicators, or run a walk-forward forecast in Stock Prediction.\n\n` +
      `Note: Demonstration response only — no live market API is connected yet.`
    );
  }

  return (
    `MarketScope AI Research Assistant (Demo Mode)\n\n` +
    `I received your query: "${prompt}".\n\n` +
    `In demonstration mode, I can explain technical indicators (RSI, MACD, Bollinger Bands), forecasting metrics (MAE, RMSE, SMAPE), walk-forward validation and why Naive baselines matter, or summarize demo snapshots for tracked tickers such as RELIANCE, TCS, INFY, HDFCBANK, AAPL, MSFT, GOOGL, and NVDA.\n\n` +
    `Once connected to your team's FastAPI backend via VITE_API_BASE_URL, this service will route prompts directly to your AI research endpoint.`
  );
}

export const chatbotService = {
  async sendMessage(conversationId: string, message: string): Promise<ChatbotReply> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      return apiRequest<ChatbotReply>('/chat/message', {
        method: 'POST',
        body: JSON.stringify({ conversation_id: conversationId, message }),
      });
    }
    return {
      reply: buildDemoReply(message),
      isDemo: true,
    };
  },
};
