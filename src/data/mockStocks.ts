import {
  AnalysisTimeframe,
  MarketIndex,
  MarketInsight,
  OHLCVBar,
  OverviewTimeframe,
  StockSummary,
  TechnicalIndicators,
} from '../types';

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateIndexSeries(
  baseValue: number,
  endValue: number,
  points: number,
  volatility: number,
  seedKey: string,
  daysSpan: number
): { date: string; value: number }[] {
  const rng = seededRandom(hashString(seedKey));
  const result: { date: string; value: number }[] = [];
  const endDate = new Date('2026-12-14T15:30:00Z');
  let current = baseValue;
  const drift = (endValue - baseValue) / Math.max(points - 1, 1);

  for (let i = 0; i < points; i++) {
    const progress = i / Math.max(points - 1, 1);
    const target = baseValue + (endValue - baseValue) * progress;
    const noise = (rng() - 0.5) * volatility * baseValue;
    current = i === points - 1 ? endValue : current * 0.65 + (target + noise + drift * 0.2) * 0.35;

    const d = new Date(endDate);
    if (daysSpan <= 1) {
      const minutesBack = Math.round(((points - 1 - i) / Math.max(points - 1, 1)) * 375);
      d.setMinutes(d.getMinutes() - minutesBack);
      result.push({
        date: d.toISOString().slice(11, 16),
        value: Number(current.toFixed(2)),
      });
    } else {
      const daysBack = Math.round(((points - 1 - i) / Math.max(points - 1, 1)) * daysSpan);
      d.setDate(d.getDate() - daysBack);
      result.push({
        date: d.toISOString().slice(0, 10),
        value: Number(current.toFixed(2)),
      });
    }
  }
  return result;
}

export const MOCK_INDICES: MarketIndex[] = [
  {
    id: 'nifty50',
    symbol: 'NIFTY 50',
    name: 'NSE Benchmark Index',
    region: 'India · NSE',
    value: 24618.45,
    change: 184.3,
    changePercent: 0.75,
    currency: 'INR',
    sparkline: [24290, 24340, 24310, 24395, 24420, 24485, 24450, 24530, 24570, 24618.45],
    seriesByTimeframe: {
      '1D': generateIndexSeries(24434, 24618.45, 36, 0.004, 'nifty-1d', 1),
      '1W': generateIndexSeries(24210, 24618.45, 35, 0.008, 'nifty-1w', 7),
      '1M': generateIndexSeries(23890, 24618.45, 30, 0.015, 'nifty-1m', 30),
      '6M': generateIndexSeries(22650, 24618.45, 60, 0.025, 'nifty-6m', 180),
      '1Y': generateIndexSeries(21240, 24618.45, 90, 0.032, 'nifty-1y', 365),
    },
  },
  {
    id: 'sensex',
    symbol: 'SENSEX',
    name: 'BSE 30 Index',
    region: 'India · BSE',
    value: 81492.15,
    change: 542.8,
    changePercent: 0.67,
    currency: 'INR',
    sparkline: [80620, 80790, 80710, 80920, 81040, 80990, 81180, 81290, 81380, 81492.15],
    seriesByTimeframe: {
      '1D': generateIndexSeries(80949, 81492.15, 36, 0.004, 'sensex-1d', 1),
      '1W': generateIndexSeries(80150, 81492.15, 35, 0.008, 'sensex-1w', 7),
      '1M': generateIndexSeries(79120, 81492.15, 30, 0.014, 'sensex-1m', 30),
      '6M': generateIndexSeries(75200, 81492.15, 60, 0.024, 'sensex-6m', 180),
      '1Y': generateIndexSeries(70480, 81492.15, 90, 0.031, 'sensex-1y', 365),
    },
  },
  {
    id: 'nasdaq',
    symbol: 'NASDAQ',
    name: 'NASDAQ Composite',
    region: 'US · NASDAQ',
    value: 19842.6,
    change: -96.45,
    changePercent: -0.48,
    currency: 'USD',
    sparkline: [19980, 19950, 19970, 19910, 19890, 19925, 19880, 19860, 19830, 19842.6],
    seriesByTimeframe: {
      '1D': generateIndexSeries(19939, 19842.6, 36, 0.005, 'nasdaq-1d', 1),
      '1W': generateIndexSeries(19620, 19842.6, 35, 0.01, 'nasdaq-1w', 7),
      '1M': generateIndexSeries(19140, 19842.6, 30, 0.018, 'nasdaq-1m', 30),
      '6M': generateIndexSeries(17480, 19842.6, 60, 0.028, 'nasdaq-6m', 180),
      '1Y': generateIndexSeries(15620, 19842.6, 90, 0.036, 'nasdaq-1y', 365),
    },
  },
  {
    id: 'sp500',
    symbol: 'S&P 500',
    name: 'S&P 500 Index',
    region: 'US · NYSE',
    value: 6048.92,
    change: 18.74,
    changePercent: 0.31,
    currency: 'USD',
    sparkline: [6012, 6018, 6010, 6025, 6031, 6027, 6038, 6042, 6044, 6048.92],
    seriesByTimeframe: {
      '1D': generateIndexSeries(6030.18, 6048.92, 36, 0.003, 'sp500-1d', 1),
      '1W': generateIndexSeries(5995, 6048.92, 35, 0.007, 'sp500-1w', 7),
      '1M': generateIndexSeries(5880, 6048.92, 30, 0.012, 'sp500-1m', 30),
      '6M': generateIndexSeries(5460, 6048.92, 60, 0.02, 'sp500-6m', 180),
      '1Y': generateIndexSeries(4920, 6048.92, 90, 0.027, 'sp500-1y', 365),
    },
  },
];

export const MOCK_STOCKS: StockSummary[] = [
  {
    ticker: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    exchange: 'NSE',
    availableExchanges: ['NSE', 'BSE'],
    currency: 'INR',
    sector: 'Energy & Digital',
    price: 1318.4,
    previousClose: 1291.85,
    change: 26.55,
    changePercent: 2.06,
    volume: 14820400,
    marketCap: '₹17.84T',
    dayHigh: 1324.9,
    dayLow: 1294.2,
    high52W: 1608.8,
    low52W: 1217.0,
    peRatio: 26.4,
    marketStatus: 'Open',
  },
  {
    ticker: 'TCS',
    name: 'Tata Consultancy Services',
    exchange: 'NSE',
    availableExchanges: ['NSE', 'BSE'],
    currency: 'INR',
    sector: 'IT Services',
    price: 4286.75,
    previousClose: 4322.1,
    change: -35.35,
    changePercent: -0.82,
    volume: 3142900,
    marketCap: '₹15.51T',
    dayHigh: 4338.0,
    dayLow: 4271.5,
    high52W: 4592.25,
    low52W: 3591.5,
    peRatio: 31.2,
    marketStatus: 'Open',
  },
  {
    ticker: 'INFY',
    name: 'Infosys Limited',
    exchange: 'NSE',
    availableExchanges: ['NSE', 'BSE', 'NYSE'],
    currency: 'INR',
    sector: 'IT Services',
    price: 1948.2,
    previousClose: 1912.6,
    change: 35.6,
    changePercent: 1.86,
    volume: 8651200,
    marketCap: '₹8.09T',
    dayHigh: 1954.4,
    dayLow: 1916.0,
    high52W: 1991.45,
    low52W: 1358.35,
    peRatio: 29.8,
    marketStatus: 'Open',
  },
  {
    ticker: 'HDFCBANK',
    name: 'HDFC Bank Limited',
    exchange: 'NSE',
    availableExchanges: ['NSE', 'BSE', 'NYSE'],
    currency: 'INR',
    sector: 'Banking & Finance',
    price: 1842.9,
    previousClose: 1854.15,
    change: -11.25,
    changePercent: -0.61,
    volume: 11204500,
    marketCap: '₹14.05T',
    dayHigh: 1861.0,
    dayLow: 1835.4,
    high52W: 1880.0,
    low52W: 1363.55,
    peRatio: 19.7,
    marketStatus: 'Open',
  },
  {
    ticker: 'ICICIBANK',
    name: 'ICICI Bank Limited',
    exchange: 'NSE',
    availableExchanges: ['NSE', 'BSE', 'NYSE'],
    currency: 'INR',
    sector: 'Banking & Finance',
    price: 1336.5,
    previousClose: 1314.2,
    change: 22.3,
    changePercent: 1.7,
    volume: 9842100,
    marketCap: '₹9.41T',
    dayHigh: 1341.0,
    dayLow: 1316.8,
    high52W: 1362.35,
    low52W: 985.5,
    peRatio: 19.4,
    marketStatus: 'Open',
  },
  {
    ticker: 'TATAMOTORS',
    name: 'Tata Motors Limited',
    exchange: 'NSE',
    availableExchanges: ['NSE', 'BSE'],
    currency: 'INR',
    sector: 'Automobiles',
    price: 786.3,
    previousClose: 805.7,
    change: -19.4,
    changePercent: -2.41,
    volume: 16492000,
    marketCap: '₹2.89T',
    dayHigh: 808.2,
    dayLow: 782.1,
    high52W: 1179.0,
    low52W: 765.4,
    peRatio: 9.8,
    marketStatus: 'Open',
  },
  {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    exchange: 'NASDAQ',
    availableExchanges: ['NASDAQ'],
    currency: 'USD',
    sector: 'Consumer Technology',
    price: 246.85,
    previousClose: 242.4,
    change: 4.45,
    changePercent: 1.84,
    volume: 42810300,
    marketCap: '$3.73T',
    dayHigh: 248.1,
    dayLow: 242.9,
    high52W: 250.8,
    low52W: 164.08,
    peRatio: 37.9,
    marketStatus: 'Pre-Market',
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corporation',
    exchange: 'NASDAQ',
    availableExchanges: ['NASDAQ'],
    currency: 'USD',
    sector: 'Enterprise Software',
    price: 446.2,
    previousClose: 449.85,
    change: -3.65,
    changePercent: -0.81,
    volume: 21450900,
    marketCap: '$3.31T',
    dayHigh: 451.4,
    dayLow: 444.3,
    high52W: 468.35,
    low52W: 366.5,
    peRatio: 35.6,
    marketStatus: 'Pre-Market',
  },
  {
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    exchange: 'NASDAQ',
    availableExchanges: ['NASDAQ'],
    currency: 'USD',
    sector: 'Search & Cloud AI',
    price: 192.4,
    previousClose: 187.95,
    change: 4.45,
    changePercent: 2.37,
    volume: 28940100,
    marketCap: '$2.36T',
    dayHigh: 193.8,
    dayLow: 188.4,
    high52W: 196.2,
    low52W: 130.67,
    peRatio: 24.8,
    marketStatus: 'Pre-Market',
  },
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    exchange: 'NASDAQ',
    availableExchanges: ['NASDAQ'],
    currency: 'USD',
    sector: 'Semiconductors & AI',
    price: 138.9,
    previousClose: 134.15,
    change: 4.75,
    changePercent: 3.54,
    volume: 68120400,
    marketCap: '$3.40T',
    dayHigh: 140.2,
    dayLow: 135.1,
    high52W: 152.89,
    low52W: 47.32,
    peRatio: 52.4,
    marketStatus: 'Pre-Market',
  },
  {
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    exchange: 'NASDAQ',
    availableExchanges: ['NASDAQ'],
    currency: 'USD',
    sector: 'Cloud & E-Commerce',
    price: 226.15,
    previousClose: 227.9,
    change: -1.75,
    changePercent: -0.77,
    volume: 31820500,
    marketCap: '$2.38T',
    dayHigh: 229.0,
    dayLow: 224.8,
    high52W: 233.0,
    low52W: 144.05,
    peRatio: 44.1,
    marketStatus: 'Pre-Market',
  },
  {
    ticker: 'TSLA',
    name: 'Tesla Inc.',
    exchange: 'NASDAQ',
    availableExchanges: ['NASDAQ'],
    currency: 'USD',
    sector: 'Electric Mobility',
    price: 418.6,
    previousClose: 429.4,
    change: -10.8,
    changePercent: -2.52,
    volume: 59410200,
    marketCap: '$1.34T',
    dayHigh: 432.1,
    dayLow: 414.5,
    high52W: 439.7,
    low52W: 138.8,
    peRatio: 96.4,
    marketStatus: 'Pre-Market',
  },
];

export const MOCK_INSIGHTS: MarketInsight[] = [
  {
    id: 'ins-1',
    category: 'Momentum',
    ticker: 'NVDA',
    title: 'Sustained upside momentum above 20-day EMA',
    summary: 'NVDA broke past short-term consolidation with consecutive higher closes and expanding intraday range.',
    signal: 'Bullish',
    metricLabel: '14-Day RSI',
    metricValue: '64.8',
    timestamp: 'Demo · Updated 14 Dec 2026',
  },
  {
    id: 'ins-2',
    category: 'Volume',
    ticker: 'RELIANCE',
    title: 'Above-average accumulation volume on NSE',
    summary: 'Session turnover is running 1.42x above its 20-session rolling mean following energy refining margin strength.',
    signal: 'Bullish',
    metricLabel: 'Vol Ratio',
    metricValue: '1.42x',
    timestamp: 'Demo · Updated 14 Dec 2026',
  },
  {
    id: 'ins-3',
    category: 'Price Action',
    ticker: 'TATAMOTORS',
    title: 'Testing lower Bollinger Band support zone',
    summary: 'Pullback of 2.41% brings price near the 20-day lower band; mean-reversion watchers monitor ₹775 support.',
    signal: 'Bearish',
    metricLabel: 'BB Width',
    metricValue: '6.8%',
    timestamp: 'Demo · Updated 14 Dec 2026',
  },
  {
    id: 'ins-4',
    category: 'Technical',
    ticker: 'GOOGL',
    title: 'MACD bullish crossover confirmed on daily frame',
    summary: 'MACD histogram turned positive for the third consecutive session while rolling volatility compressed.',
    signal: 'Bullish',
    metricLabel: 'MACD Hist',
    metricValue: '+1.24',
    timestamp: 'Demo · Updated 14 Dec 2026',
  },
];

export function generateOHLCV(
  ticker: string,
  timeframe: AnalysisTimeframe = '6M',
  exchangeOverride?: string
): OHLCVBar[] {
  const stock = MOCK_STOCKS.find((s) => s.ticker === ticker) || MOCK_STOCKS[0];
  const barCountMap: Record<AnalysisTimeframe, number> = {
    '1D': 48,
    '5D': 65,
    '1M': 22,
    '6M': 126,
    '1Y': 252,
    '5Y': 260, // weekly bars for 5Y for clean chart rendering
  };
  const bars = barCountMap[timeframe];
  const seed = hashString(`${ticker}-${timeframe}-${exchangeOverride || stock.exchange}`);
  const rng = seededRandom(seed);

  const endPrice = stock.price;
  const volScale =
    timeframe === '1D'
      ? 0.0035
      : timeframe === '5D'
        ? 0.007
        : timeframe === '1M'
          ? 0.013
          : timeframe === '6M'
            ? 0.017
            : timeframe === '1Y'
              ? 0.02
              : 0.032;

  // Generate backwards from endPrice so the final bar always matches stock.price
  const closes: number[] = new Array(bars);
  closes[bars - 1] = endPrice;
  for (let i = bars - 2; i >= 0; i--) {
    const pctStep = (rng() - 0.485) * volScale;
    closes[i] = Math.max(stock.price * 0.35, closes[i + 1] / (1 + pctStep));
  }

  const endDate = new Date('2026-12-14T15:30:00Z');
  const result: OHLCVBar[] = [];

  for (let i = 0; i < bars; i++) {
    const close = Number(closes[i].toFixed(2));
    const prevClose = i > 0 ? closes[i - 1] : close * (1 - (rng() - 0.5) * 0.01);
    const open = Number((prevClose * (1 + (rng() - 0.5) * 0.006)).toFixed(2));
    const bodyMax = Math.max(open, close);
    const bodyMin = Math.min(open, close);
    const wickUp = bodyMax * (rng() * volScale * 0.65);
    const wickDown = bodyMin * (rng() * volScale * 0.65);
    const high = Number((bodyMax + wickUp).toFixed(2));
    const low = Number(Math.max(0.01, bodyMin - wickDown).toFixed(2));
    const volume = Math.round(stock.volume * (0.55 + rng() * 0.95) * (timeframe === '1D' ? 0.04 : 1));

    let timeStr: string;
    if (timeframe === '1D' || timeframe === '5D') {
      const stepMinutes = timeframe === '1D' ? 8 : 60;
      const dt = new Date(endDate.getTime() - (bars - 1 - i) * stepMinutes * 60_000);
      // Lightweight charts expects unix timestamp (seconds) or YYYY-MM-DD; we keep ISO-like date/time or unique daily business dates for clean lightweight-charts compatibility
      // Wait: lightweight-charts BusinessDay string only supports YYYY-MM-DD without time unless using UTCTimestamp!
      // Let's format YYYY-MM-DD for >= 1M, and for 1D/5D we'll convert in chart component to UTCTimestamp cleanly!
      timeStr = dt.toISOString().slice(0, 16).replace('T', ' ');
    } else {
      const stepDays = timeframe === '5Y' ? 7 : 1;
      const dt = new Date(endDate);
      // Skip weekends roughly by advancing calendar days proportionally
      const calOffset = Math.round((bars - 1 - i) * stepDays * (stepDays === 1 ? 1.42 : 1));
      dt.setDate(dt.getDate() - calOffset);
      while (dt.getDay() === 0 || dt.getDay() === 6) {
        dt.setDate(dt.getDate() - 1);
      }
      timeStr = dt.toISOString().slice(0, 10);
    }

    result.push({ time: timeStr, open, high, low, close, volume });
  }

  // Ensure strictly ascending unique timestamps for lightweight-charts
  for (let i = 1; i < result.length; i++) {
    if (result[i].time <= result[i - 1].time) {
      if (result[i].time.length === 10) {
        const prev = new Date(result[i - 1].time + 'T00:00:00Z');
        prev.setDate(prev.getDate() + 1);
        result[i].time = prev.toISOString().slice(0, 10);
      } else {
        const prev = new Date(result[i - 1].time.replace(' ', 'T') + ':00Z');
        prev.setMinutes(prev.getMinutes() + 5);
        result[i].time = prev.toISOString().slice(0, 16).replace('T', ' ');
      }
    }
  }

  return result;
}

function calcEMA(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const ema: number[] = [];
  let prev = values[0] || 0;
  for (let i = 0; i < values.length; i++) {
    const val = i === 0 ? values[i] : values[i] * k + prev * (1 - k);
    ema.push(val);
    prev = val;
  }
  return ema;
}

function calcSMA(values: number[], period: number): number {
  if (values.length === 0) return 0;
  const slice = values.slice(-Math.min(period, values.length));
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

export function computeTechnicalIndicators(bars: OHLCVBar[]): TechnicalIndicators {
  const closes = bars.map((b) => b.close);
  const n = closes.length;

  // RSI 14
  const rsiSeries: { time: string; value: number }[] = [];
  let avgGain = 0;
  let avgLoss = 0;
  const rsiPeriod = 14;
  for (let i = 1; i < n; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    if (i <= rsiPeriod) {
      avgGain += gain / rsiPeriod;
      avgLoss += loss / rsiPeriod;
    } else {
      avgGain = (avgGain * (rsiPeriod - 1) + gain) / rsiPeriod;
      avgLoss = (avgLoss * (rsiPeriod - 1) + loss) / rsiPeriod;
    }
    if (i >= rsiPeriod) {
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + rs);
      rsiSeries.push({ time: bars[i].time, value: Number(rsi.toFixed(2)) });
    }
  }
  const latestRsi = rsiSeries.length ? rsiSeries[rsiSeries.length - 1].value : 52.4;

  // MACD 12/26/9
  const ema12Arr = calcEMA(closes, 12);
  const ema26Arr = calcEMA(closes, 26);
  const macdRaw = ema12Arr.map((v, i) => v - ema26Arr[i]);
  const signalArr = calcEMA(macdRaw, 9);
  const macdSeries = bars.slice(-40).map((b, idx) => {
    const i = Math.max(0, bars.length - 40) + idx;
    const m = macdRaw[i];
    const s = signalArr[i];
    return {
      time: b.time,
      macd: Number(m.toFixed(2)),
      signal: Number(s.toFixed(2)),
      histogram: Number((m - s).toFixed(2)),
    };
  });
  const latestMacd = macdSeries[macdSeries.length - 1] || { macd: 0, signal: 0, histogram: 0 };

  // Bollinger 20, 2
  const bbSlice = closes.slice(-Math.min(20, n));
  const bbMiddle = calcSMA(closes, 20);
  const variance = bbSlice.reduce((acc, c) => acc + (c - bbMiddle) ** 2, 0) / Math.max(bbSlice.length, 1);
  const stdDev = Math.sqrt(variance);
  const bbUpper = bbMiddle + 2 * stdDev;
  const bbLower = bbMiddle - 2 * stdDev;
  const bbBandwidth = bbMiddle > 0 ? ((bbUpper - bbLower) / bbMiddle) * 100 : 0;

  // ATR 14
  const trs: number[] = [];
  for (let i = 1; i < n; i++) {
    const tr = Math.max(
      bars[i].high - bars[i].low,
      Math.abs(bars[i].high - bars[i - 1].close),
      Math.abs(bars[i].low - bars[i - 1].close)
    );
    trs.push(tr);
  }
  const atr14 = calcSMA(trs, 14);

  // Momentum 10
  const momentum10 = n > 10 ? ((closes[n - 1] - closes[n - 11]) / closes[n - 11]) * 100 : 0;

  // Rolling Volatility 20 (annualized %)
  const returns: number[] = [];
  for (let i = Math.max(1, n - 20); i < n; i++) {
    returns.push((closes[i] - closes[i - 1]) / closes[i - 1]);
  }
  const meanRet = returns.reduce((a, b) => a + b, 0) / Math.max(returns.length, 1);
  const retVar = returns.reduce((acc, r) => acc + (r - meanRet) ** 2, 0) / Math.max(returns.length, 1);
  const rollingVolatility20 = Math.sqrt(retVar) * Math.sqrt(252) * 100;

  return {
    rsi14: Number(latestRsi.toFixed(2)),
    rsiSeries: rsiSeries.slice(-40),
    macd: {
      macdLine: latestMacd.macd,
      signalLine: latestMacd.signal,
      histogram: latestMacd.histogram,
      series: macdSeries,
    },
    sma20: Number(calcSMA(closes, 20).toFixed(2)),
    sma50: Number(calcSMA(closes, 50).toFixed(2)),
    sma200: Number(calcSMA(closes, 200).toFixed(2)),
    ema12: Number((ema12Arr[n - 1] || 0).toFixed(2)),
    ema26: Number((ema26Arr[n - 1] || 0).toFixed(2)),
    bollinger: {
      upper: Number(bbUpper.toFixed(2)),
      middle: Number(bbMiddle.toFixed(2)),
      lower: Number(bbLower.toFixed(2)),
      bandwidth: Number(bbBandwidth.toFixed(2)),
    },
    atr14: Number(atr14.toFixed(2)),
    momentum10: Number(momentum10.toFixed(2)),
    rollingVolatility20: Number(rollingVolatility20.toFixed(2)),
  };
}
