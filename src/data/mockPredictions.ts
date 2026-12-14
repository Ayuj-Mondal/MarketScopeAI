import {
  ForecastHorizon,
  ForecastingModelId,
  ForecastPoint,
  ModelMetricRow,
  PredictionRequest,
  PredictionResult,
} from '../types';
import { getHorizonLabel, getHorizonSessions } from '../utils/format';
import { generateOHLCV, MOCK_STOCKS } from './mockStocks';

export const FORECAST_MODELS: {
  id: ForecastingModelId;
  name: string;
  family: ModelMetricRow['family'] | 'Meta';
  description: string;
}[] = [
  { id: 'auto', name: 'Automatic Model Selection', family: 'Meta', description: 'Selects best model via chronological walk-forward validation' },
  { id: 'naive', name: 'Naive', family: 'Baseline', description: 'Last observed closing price carried forward (Random Walk)' },
  { id: 'seasonal_naive', name: 'Seasonal Naive', family: 'Baseline', description: 'Repeats values from the prior trading cycle' },
  { id: 'ridge', name: 'Ridge Regression', family: 'Linear', description: 'L2-regularized linear model over lagged returns & indicators' },
  { id: 'random_forest', name: 'Random Forest', family: 'Ensemble', description: 'Bagged decision trees over engineered momentum features' },
  { id: 'extra_trees', name: 'Extra Trees', family: 'Ensemble', description: 'Randomized tree splits reducing variance on noisy series' },
  { id: 'hist_gradient_boosting', name: 'Histogram Gradient Boosting', family: 'Ensemble', description: 'Fast binned gradient boosted trees for tabular lag features' },
  { id: 'xgboost', name: 'XGBoost', family: 'Ensemble', description: 'Regularized gradient boosted trees with walk-forward tuning' },
  { id: 'lstm', name: 'LSTM', family: 'Deep Learning', description: 'Long Short-Term Memory recurrent sequence network' },
  { id: 'arima', name: 'ARIMA', family: 'Statistical', description: 'Autoregressive Integrated Moving Average time-series model' },
  { id: 'sarima', name: 'SARIMA', family: 'Statistical', description: 'Seasonal ARIMA capturing periodic calendar effects' },
  { id: 'exp_smoothing', name: 'Exponential Smoothing', family: 'Statistical', description: 'Holt-Winters damped trend & level smoothing' },
  { id: 'prophet', name: 'Prophet', family: 'Statistical', description: 'Additive piecewise trend with weekly/yearly seasonality' },
];

export const HORIZON_OPTIONS: { id: ForecastHorizon; label: string; sessions: number }[] = [
  { id: '1d', label: '1 Session', sessions: 1 },
  { id: '3d', label: '3 Sessions', sessions: 3 },
  { id: '7d', label: '7 Sessions', sessions: 7 },
  { id: '15d', label: '15 Sessions', sessions: 15 },
  { id: '30d', label: '30 Sessions', sessions: 30 },
  { id: '3m', label: '3 Months', sessions: 63 },
  { id: '6m', label: '6 Months', sessions: 126 },
];

function hashSeed(input: string): number {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = (h * 33) ^ input.charCodeAt(i);
  }
  return Math.abs(h);
}

function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildMockPrediction(req: PredictionRequest): PredictionResult {
  const stock = MOCK_STOCKS.find((s) => s.ticker === req.ticker) || MOCK_STOCKS[0];
  const historicalBars = generateOHLCV(stock.ticker, '6M', req.exchange);
  const recentBars = historicalBars.slice(-45);
  const latestBar = recentBars[recentBars.length - 1];
  const latestClose = stock.price;
  const sessions = getHorizonSessions(req.horizon);
  const rng = makeRng(hashSeed(`${req.ticker}-${req.horizon}-${req.interval}-${req.model}`));

  // Determine whether complex models beat Naive baseline on walk-forward validation.
  // For TCS, HDFCBANK, or 1d ultra-short horizons on certain stocks, Naive wins!
  const naivePreferred =
    stock.ticker === 'HDFCBANK' ||
    stock.ticker === 'TCS' ||
    (req.horizon === '1d' && (stock.ticker === 'AMZN' || stock.ticker === 'INFY'));

  const scaleFactor = stock.price * 0.012 * Math.sqrt(Math.max(sessions, 1) / 7);
  const naiveValMae = Number((scaleFactor * (0.95 + rng() * 0.12)).toFixed(2));
  const naiveTestMae = Number((naiveValMae * (1.02 + rng() * 0.08)).toFixed(2));
  const naiveRmse = Number((naiveTestMae * 1.28).toFixed(2));
  const naiveSmape = Number(((naiveTestMae / latestClose) * 100).toFixed(2));

  const nonMetaModels = FORECAST_MODELS.filter((m) => m.id !== 'auto') as {
    id: Exclude<ForecastingModelId, 'auto'>;
    name: string;
    family: ModelMetricRow['family'];
  }[];

  // Pick a top candidate if not naivePreferred
  const preferredWinnerByTicker: Record<string, Exclude<ForecastingModelId, 'auto'>> = {
    RELIANCE: 'xgboost',
    NVDA: 'lstm',
    AAPL: 'ridge',
    GOOGL: 'hist_gradient_boosting',
    MSFT: 'exp_smoothing',
    INFY: 'random_forest',
    ICICIBANK: 'extra_trees',
    TATAMOTORS: 'arima',
    AMZN: 'prophet',
    TSLA: 'lstm',
  };
  const candidateWinner = preferredWinnerByTicker[stock.ticker] || 'xgboost';

  const rawRows: ModelMetricRow[] = nonMetaModels.map((m) => {
    if (m.id === 'naive') {
      return {
        modelId: 'naive',
        modelName: 'Naive',
        family: 'Baseline',
        validationMae: naiveValMae,
        testMae: naiveTestMae,
        rmse: naiveRmse,
        smape: naiveSmape,
        directionalAccuracy: 50.0,
        beatsNaive: false,
        isSelected: false,
        status: 'Evaluated',
      };
    }

    if (m.id === 'seasonal_naive') {
      const valMae = Number((naiveValMae * (1.04 + rng() * 0.12)).toFixed(2));
      const testMae = Number((valMae * (1.03 + rng() * 0.07)).toFixed(2));
      return {
        modelId: m.id,
        modelName: m.name,
        family: m.family,
        validationMae: valMae,
        testMae,
        rmse: Number((testMae * 1.31).toFixed(2)),
        smape: Number(((testMae / latestClose) * 100).toFixed(2)),
        directionalAccuracy: Number((48.2 + rng() * 4.5).toFixed(1)),
        beatsNaive: false,
        isSelected: false,
        status: 'Evaluated',
      };
    }

    // For demo realism, mark SARIMA unavailable on 1d horizon with insufficient seasonal cycle
    if (m.id === 'sarima' && req.horizon === '1d') {
      return {
        modelId: m.id,
        modelName: m.name,
        family: m.family,
        validationMae: 0,
        testMae: 0,
        rmse: 0,
        smape: 0,
        directionalAccuracy: 0,
        beatsNaive: false,
        isSelected: false,
        status: 'Unavailable',
      };
    }

    let multiplier: number;
    if (naivePreferred) {
      // Every complex model performs slightly worse than Naive baseline
      multiplier = 1.03 + rng() * 0.24;
    } else if (m.id === candidateWinner) {
      multiplier = 0.78 + rng() * 0.06;
    } else if (m.family === 'Ensemble' || m.family === 'Linear') {
      multiplier = 0.86 + rng() * 0.22;
    } else {
      multiplier = 0.92 + rng() * 0.26;
    }

    const valMae = Number((naiveValMae * multiplier).toFixed(2));
    const testMae = Number((valMae * (1.01 + rng() * 0.08)).toFixed(2));
    const rmse = Number((testMae * (1.24 + rng() * 0.12)).toFixed(2));
    const smape = Number(((testMae / latestClose) * 100).toFixed(2));
    const beatsNaive = valMae < naiveValMae && testMae < naiveTestMae;
    const dirAcc = beatsNaive ? Number((54.5 + rng() * 11.5).toFixed(1)) : Number((46.0 + rng() * 5.2).toFixed(1));

    return {
      modelId: m.id,
      modelName: m.name,
      family: m.family,
      validationMae: valMae,
      testMae,
      rmse,
      smape,
      directionalAccuracy: dirAcc,
      beatsNaive,
      isSelected: false,
      status: 'Evaluated',
    };
  });

  // Sort evaluated models by validationMae ascending, Unavailable at bottom
  rawRows.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'Evaluated' ? -1 : 1;
    return a.validationMae - b.validationMae;
  });

  let selectedId: Exclude<ForecastingModelId, 'auto'>;
  if (req.model === 'auto') {
    const bestNonNaive = rawRows.find((r) => r.status === 'Evaluated' && r.modelId !== 'naive' && r.beatsNaive);
    selectedId = bestNonNaive ? bestNonNaive.modelId : 'naive';
  } else {
    selectedId = req.model;
  }

  const finalRows = rawRows.map((r) => ({
    ...r,
    isSelected: r.modelId === selectedId,
  }));

  const selectedRow = finalRows.find((r) => r.modelId === selectedId) || finalRows[0];
  const naiveBaselineSelected = selectedId === 'naive';

  // Build forecast trajectory
  const series: ForecastPoint[] = recentBars.map((bar, idx) => ({
    date: bar.time.slice(0, 10),
    actual: bar.close,
    ...(idx === recentBars.length - 1 ? { predicted: bar.close, lowerBound: bar.close, upperBound: bar.close } : {}),
  }));

  const lastDate = new Date(latestBar.time.slice(0, 10) + 'T00:00:00Z');
  const displaySteps = Math.min(sessions, 36);
  const stepCalendarIncrement = sessions > 36 ? Math.max(1, Math.round(sessions / displaySteps)) : 1;

  // Determine directional drift based on model and stock
  const baseBias = naiveBaselineSelected
    ? 0
    : stock.changePercent >= 0
      ? 0.012 + rng() * 0.032
      : -0.008 + (rng() - 0.3) * 0.025;
  const horizonTargetPct = baseBias * Math.sqrt(sessions / 7);
  const targetPrice = naiveBaselineSelected ? latestClose : latestClose * (1 + horizonTargetPct);

  let currentPred = latestClose;
  let cursorDate = new Date(lastDate);

  for (let i = 1; i <= displaySteps; i++) {
    cursorDate.setDate(cursorDate.getDate() + stepCalendarIncrement);
    while (cursorDate.getDay() === 0 || cursorDate.getDay() === 6) {
      cursorDate.setDate(cursorDate.getDate() + 1);
    }
    const progress = i / displaySteps;
    if (naiveBaselineSelected) {
      currentPred = latestClose;
    } else {
      const wave = Math.sin(progress * Math.PI * 2.2) * (selectedRow.rmse * 0.25);
      const linear = latestClose + (targetPrice - latestClose) * progress;
      currentPred = Number((linear + wave * (1 - progress * 0.35)).toFixed(2));
    }

    const uncertaintyRadius = selectedRow.rmse * Math.sqrt(progress * Math.max(1, sessions / 5)) * 0.65;
    series.push({
      date: cursorDate.toISOString().slice(0, 10),
      predicted: currentPred,
      lowerBound: Number(Math.max(0.01, currentPred - uncertaintyRadius).toFixed(2)),
      upperBound: Number((currentPred + uncertaintyRadius).toFixed(2)),
    });
  }

  const finalPredicted = series[series.length - 1].predicted ?? latestClose;
  const expectedChange = Number((finalPredicted - latestClose).toFixed(2));
  const expectedChangePercent = Number(((expectedChange / latestClose) * 100).toFixed(2));

  const naiveRow = finalRows.find((r) => r.modelId === 'naive')!;

  const explanation = naiveBaselineSelected
    ? {
        headline: `Naive baseline retained as preferred model for ${stock.ticker} (${getHorizonLabel(req.horizon)})`,
        whySelected:
          req.model === 'auto'
            ? `Across chronological walk-forward validation folds, none of the evaluated machine learning or statistical models beat the Naive random-walk baseline on both validation MAE (${naiveRow.validationMae}) and out-of-sample test MAE (${naiveRow.testMae}).`
            : `You explicitly selected the Naive baseline, which carries forward the latest observed closing price (${latestClose}) without imposing speculative trend assumptions.`,
        naiveComparison: `The closest non-naive candidate achieved a validation MAE of ${finalRows.find((r) => r.modelId !== 'naive' && r.status === 'Evaluated')?.validationMae ?? 'N/A'}, failing to clear the Naive benchmark (${naiveRow.validationMae}). Under MarketScope AI's strict selection discipline, complex models are rejected when they do not outperform the baseline.`,
        metricsSummary: `Baseline SMAPE stands at ${naiveRow.smape}% with RMSE of ${naiveRow.rmse}. Retaining the Naive forecast avoids overfitting short-term market noise.`,
        walkForwardNotes:
          'Evaluated using expanding-window chronological walk-forward splits (no random shuffling or future data leakage). All lag features and scalers are fit strictly within each training fold.',
      }
    : {
        headline: `${selectedRow.modelName} selected for ${stock.ticker} over ${getHorizonLabel(req.horizon)}`,
        whySelected:
          req.model === 'auto'
            ? `${selectedRow.modelName} achieved the lowest chronological walk-forward validation MAE (${selectedRow.validationMae}) and maintained strong out-of-sample generalization on the holdout test split (${selectedRow.testMae}).`
            : `${selectedRow.modelName} was manually selected for evaluation. Its walk-forward validation MAE is ${selectedRow.validationMae} with ${selectedRow.directionalAccuracy}% directional accuracy.`,
        naiveComparison: selectedRow.beatsNaive
          ? `${selectedRow.modelName} outperformed the Naive baseline (Validation MAE ${selectedRow.validationMae} vs. ${naiveRow.validationMae}, an improvement of ${(((naiveRow.validationMae - selectedRow.validationMae) / naiveRow.validationMae) * 100).toFixed(1)}%).`
          : `Note: ${selectedRow.modelName} recorded a validation MAE of ${selectedRow.validationMae} compared to the Naive baseline's ${naiveRow.validationMae}. In automatic mode, Naive would be preferred for this configuration.`,
        metricsSummary: `Out-of-sample RMSE is ${selectedRow.rmse} with SMAPE of ${selectedRow.smape}% and directional accuracy of ${selectedRow.directionalAccuracy}%. Uncertainty bands widen proportionally with forecast horizon.`,
        walkForwardNotes:
          'Metrics reflect expanding-window chronological walk-forward validation where parameters are re-estimated prior to each test fold.',
      };

  return {
    ticker: stock.ticker,
    exchange: req.exchange,
    currency: stock.currency,
    horizon: req.horizon,
    horizonLabel: getHorizonLabel(req.horizon),
    requestedModel: req.model,
    selectedModelId: selectedId,
    selectedModelName: selectedRow.modelName,
    naiveBaselineSelected,
    latestActualClose: latestClose,
    predictedClose: finalPredicted,
    expectedChange,
    expectedChangePercent,
    lastDataTimestamp: `${latestBar.time.slice(0, 10)} · Session Close (Demo)`,
    series,
    boundaryDate: latestBar.time.slice(0, 10),
    modelComparison: finalRows,
    explanation,
    isDemoData: true,
  };
}
