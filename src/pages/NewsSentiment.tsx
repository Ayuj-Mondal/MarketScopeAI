import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Info, Newspaper, Search } from 'lucide-react';
import {
  DailySentimentTrendChart,
  SentimentDonutChart,
  SentimentVsReturnChart,
} from '../components/charts/SentimentCharts';
import { Modal } from '../components/common/Modal';
import { useApp } from '../context/AppContext';
import { MOCK_STOCKS } from '../data/mockStocks';
import { NewsSentimentResponse, newsService } from '../services/newsService';
import { NewsArticle, SentimentLabel } from '../types';

export default function NewsSentiment() {
  const { settings } = useApp();
  const [tickerFilter, setTickerFilter] = useState<string>('ALL');
  const [sentimentFilter, setSentimentFilter] = useState<SentimentLabel | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<NewsSentimentResponse | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const res = await newsService.getNewsAndSentiment(tickerFilter, sentimentFilter);
      if (mounted) setData(res);
    }
    load();
    return () => {
      mounted = false;
    };
  }, [tickerFilter, sentimentFilter, settings.dataMode]);

  const filteredArticles = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.articles;
    return data.articles.filter(
      (a) =>
        a.headline.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.ticker.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  const sentimentColor = (label: SentimentLabel) => {
    if (label === 'Positive') return 'text-positive';
    if (label === 'Negative') return 'text-negative';
    return 'text-text-secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header & Independence Notice */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary">Financial News & Sentiment Analytics</h2>
          <p className="mt-1 text-xs sm:text-sm text-text-secondary">
            Headline polarity classification and historical sentiment tracking across tracked stocks (Demo Data).
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-bg-card px-3.5 py-2.5 text-xs text-text-secondary max-w-md">
          <Info className="h-4 w-4 text-accent-primary shrink-0 mt-0.5" />
          <span>
            Sentiment analysis is an independent analytical module and is{' '}
            <strong className="text-text-primary">not automatically fed</strong> into the price forecasting models.
          </span>
        </div>
      </section>

      {/* Filters Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="news-ticker-filter" className="sr-only">
              Filter by Stock
            </label>
            <select
              id="news-ticker-filter"
              value={tickerFilter}
              onChange={(e) => setTickerFilter(e.target.value)}
              className="rounded-lg border border-border-subtle bg-bg-main px-3 py-2 text-xs font-medium text-text-primary focus:border-accent-primary focus:outline-none"
            >
              <option value="ALL">All Tracked Stocks</option>
              {MOCK_STOCKS.map((s) => (
                <option key={s.ticker} value={s.ticker}>
                  {s.ticker} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-bg-elevated p-1">
            {(['All', 'Positive', 'Neutral', 'Negative'] as (SentimentLabel | 'All')[]).map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setSentimentFilter(lbl)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sentimentFilter === lbl
                    ? 'bg-bg-card text-text-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headlines or sources..."
            aria-label="Search news headlines"
            className="w-full rounded-lg border border-border-subtle bg-bg-main pl-8 pr-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
          />
        </div>
      </section>

      {/* Sentiment Analytics Row */}
      {data && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sentiment Score + Distribution Donut */}
          <div className="lg:col-span-4 rounded-xl border border-border-subtle bg-bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">Sentiment Distribution</h3>
                <p className="text-xs text-text-muted">Polarity share for current stock filter</p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-[11px] text-text-muted">Avg Score</div>
                <div
                  className={`text-base font-bold ${
                    data.distribution.averageScore > 0.05
                      ? 'text-positive'
                      : data.distribution.averageScore < -0.05
                        ? 'text-negative'
                        : 'text-text-secondary'
                  }`}
                >
                  {data.distribution.averageScore >= 0 ? '+' : ''}
                  {data.distribution.averageScore.toFixed(2)}
                </div>
              </div>
            </div>
            <SentimentDonutChart
              positive={data.distribution.positive}
              neutral={data.distribution.neutral}
              negative={data.distribution.negative}
            />
          </div>

          {/* Daily Sentiment Trend */}
          <div className="lg:col-span-4 rounded-xl border border-border-subtle bg-bg-card p-5 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Daily Sentiment Trend</h3>
              <p className="text-xs text-text-muted">Aggregate polarity index (-1.0 to +1.0)</p>
            </div>
            <DailySentimentTrendChart data={data.dailyTrend} />
          </div>

          {/* Sentiment vs Subsequent Returns */}
          <div className="lg:col-span-4 rounded-xl border border-border-subtle bg-bg-card p-5 space-y-2">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Sentiment vs. Subsequent Returns</h3>
              <p className="text-xs text-text-muted">
                Historical comparison (Demo) · <strong className="text-text-secondary">Correlation does not imply causation</strong>.
              </p>
            </div>
            <SentimentVsReturnChart data={data.dailyTrend} />
          </div>
        </section>
      )}

      {/* News Feed */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-accent-primary" />
            <h3 className="text-sm font-semibold text-text-primary">
              Financial News Feed ({filteredArticles.length})
            </h3>
          </div>
          <span className="text-xs text-text-muted">Demonstration articles</span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="rounded-xl border border-border-subtle bg-bg-card p-10 text-center space-y-2">
            <p className="text-sm font-medium text-text-primary">No matching news articles found</p>
            <p className="text-xs text-text-secondary">Try clearing the ticker or sentiment filter to view all articles.</p>
            <button
              type="button"
              onClick={() => {
                setTickerFilter('ALL');
                setSentimentFilter('All');
                setSearchQuery('');
              }}
              className="mt-2 rounded-lg bg-accent-primary px-3.5 py-1.5 text-xs font-medium text-white hover:bg-accent-primary/90 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-card p-5 hover:border-border-strong transition-colors"
              >
                <div>
                  {/* Clean unboxed metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/analysis/${article.ticker}`}
                        className="font-mono font-semibold text-accent-primary hover:underline"
                      >
                        {article.ticker}
                      </Link>
                      <span aria-hidden="true">·</span>
                      <span>{article.source}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedAt}</span>
                    </div>
                    <span className={`font-semibold ${sentimentColor(article.sentiment)}`}>
                      {article.sentiment} ({article.sentimentScore >= 0 ? '+' : ''}
                      {article.sentimentScore.toFixed(2)})
                    </span>
                  </div>

                  <h4 className="mt-2.5 text-base font-semibold text-text-primary leading-snug">
                    {article.headline}
                  </h4>
                  <p className="mt-2 text-xs sm:text-sm text-text-secondary leading-relaxed">
                    {article.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border-subtle/70 flex items-center justify-between text-xs">
                  <span className="text-text-muted">{article.companyName}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(article)}
                    className="inline-flex items-center gap-1.5 font-medium text-accent-primary hover:underline"
                  >
                    <span>Read Article</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Article Reader Modal */}
      <Modal
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.headline || ''}
        description={
          selectedArticle
            ? `${selectedArticle.source} · ${selectedArticle.publishedAt} · ${selectedArticle.ticker}`
            : ''
        }
      >
        {selectedArticle && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-main px-3.5 py-2.5 text-xs">
              <span className="text-text-secondary">
                Related Security: <strong className="font-mono text-text-primary">{selectedArticle.ticker}</strong>
              </span>
              <span className={`font-semibold ${sentimentColor(selectedArticle.sentiment)}`}>
                {selectedArticle.sentiment} ({selectedArticle.sentimentScore >= 0 ? '+' : ''}
                {selectedArticle.sentimentScore.toFixed(2)})
              </span>
            </div>
            <p className="text-text-secondary leading-relaxed">{selectedArticle.description}</p>
            <p className="text-xs text-text-muted leading-relaxed">
              This is a demonstration news record curated for frontend sentiment classification testing. When connected
              to the FastAPI backend, the article link will open the live source URL ({selectedArticle.url}).
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Link
                to={`/analysis/${selectedArticle.ticker}`}
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg bg-accent-primary px-3.5 py-2 text-xs font-medium text-white hover:bg-accent-primary/90 transition-colors"
              >
                Open {selectedArticle.ticker} Analysis
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
