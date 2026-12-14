import { MOCK_DAILY_SENTIMENT, MOCK_NEWS } from '../data/mockNews';
import { DailySentimentPoint, NewsArticle, SentimentLabel } from '../types';
import { apiRequest, getApiConfig } from './api';

export interface NewsSentimentResponse {
  articles: NewsArticle[];
  dailyTrend: DailySentimentPoint[];
  distribution: {
    positive: number;
    neutral: number;
    negative: number;
    averageScore: number;
  };
}

export const newsService = {
  async getNewsAndSentiment(tickerFilter?: string, sentimentFilter?: SentimentLabel | 'All'): Promise<NewsSentimentResponse> {
    const { mode } = getApiConfig();
    if (mode === 'api') {
      const qs = new URLSearchParams();
      if (tickerFilter && tickerFilter !== 'ALL') qs.set('ticker', tickerFilter);
      if (sentimentFilter && sentimentFilter !== 'All') qs.set('sentiment', sentimentFilter);
      return apiRequest<NewsSentimentResponse>(`/news/sentiment?${qs.toString()}`);
    }

    let articles = [...MOCK_NEWS];
    if (tickerFilter && tickerFilter !== 'ALL') {
      articles = articles.filter((a) => a.ticker === tickerFilter);
    }
    if (sentimentFilter && sentimentFilter !== 'All') {
      articles = articles.filter((a) => a.sentiment === sentimentFilter);
    }

    const baseForStats =
      tickerFilter && tickerFilter !== 'ALL'
        ? MOCK_NEWS.filter((a) => a.ticker === tickerFilter)
        : MOCK_NEWS;

    const positive = baseForStats.filter((a) => a.sentiment === 'Positive').length;
    const neutral = baseForStats.filter((a) => a.sentiment === 'Neutral').length;
    const negative = baseForStats.filter((a) => a.sentiment === 'Negative').length;
    const averageScore =
      baseForStats.length > 0
        ? Number((baseForStats.reduce((sum, a) => sum + a.sentimentScore, 0) / baseForStats.length).toFixed(2))
        : 0;

    return {
      articles,
      dailyTrend: MOCK_DAILY_SENTIMENT,
      distribution: { positive, neutral, negative, averageScore },
    };
  },
};
