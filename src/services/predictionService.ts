import { buildMockPrediction } from '../data/mockPredictions';
import { PredictionRequest, PredictionResult } from '../types';
import { apiRequest, getApiConfig } from './api';

export class PredictionServiceError extends Error {
  kind: 'error' | 'insufficient_data' | 'model_unavailable';

  constructor(message: string, kind: 'error' | 'insufficient_data' | 'model_unavailable') {
    super(message);
    this.name = 'PredictionServiceError';
    this.kind = kind;
  }
}

export const predictionService = {
  async generatePrediction(request: PredictionRequest): Promise<PredictionResult> {
    const { mode } = getApiConfig();

    if (mode === 'api') {
      return apiRequest<PredictionResult>('/predictions/generate', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    }

    if (request.simulateState === 'error') {
      throw new PredictionServiceError(
        'Simulated forecast service timeout while fetching remote model artifacts. Retry or inspect backend configuration.',
        'error'
      );
    }

    if (request.simulateState === 'insufficient_data') {
      throw new PredictionServiceError(
        `Insufficient historical observations for ${request.ticker} at interval "${request.interval}" to satisfy walk-forward validation window requirements (minimum 90 sessions needed).`,
        'insufficient_data'
      );
    }

    if (request.simulateState === 'model_unavailable') {
      throw new PredictionServiceError(
        `The requested model (${request.model.toUpperCase()}) is currently unavailable in the active worker pool for ${request.exchange}:${request.ticker}.`,
        'model_unavailable'
      );
    }

    return buildMockPrediction(request);
  },
};
