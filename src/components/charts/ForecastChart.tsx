import { useId } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { CurrencyCode, ForecastPoint } from '../../types';
import { formatCurrency } from '../../utils/format';

interface ForecastChartProps {
  series: ForecastPoint[];
  boundaryDate: string;
  currency: CurrencyCode;
  showUncertainty: boolean;
  modelName: string;
}

export function ForecastChart({
  series,
  boundaryDate,
  currency,
  showUncertainty,
  modelName,
}: ForecastChartProps) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';
  const bandId = useId().replace(/:/g, '');

  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  // Recharts range area uses [lower, upper] tuple for clean confidence band
  const chartData = series.map((pt) => ({
    ...pt,
    bandRange:
      pt.lowerBound !== undefined && pt.upperBound !== undefined
        ? ([pt.lowerBound, pt.upperBound] as [number, number])
        : undefined,
  }));

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-secondary">
        <div className="flex items-center gap-2">
          <span className="inline-block h-0.5 w-5 bg-text-primary" />
          <span>Historical Actual Close</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-accent-primary" />
          <span>Predicted ({modelName})</span>
        </div>
        {showUncertainty && (
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-4 rounded-sm bg-accent-primary/20 border border-accent-primary/40" />
            <span>Uncertainty Interval</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="inline-block h-3.5 w-px bg-accent-secondary" />
          <span>Forecast Boundary ({boundaryDate})</span>
        </div>
      </div>

      <div className="h-[340px] sm:h-[390px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 14, right: 16, bottom: 4, left: 6 }}>
            <defs>
              <linearGradient id={`band-${bandId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3987FF" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#3987FF" stopOpacity={0.06} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: tickColor, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: tickColor, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={72}
              tickFormatter={(v) => formatCurrency(Number(v), currency, 0)}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload as ForecastPoint;
                return (
                  <div className="rounded-lg border border-border-subtle bg-bg-card px-3.5 py-2.5 shadow-xl text-xs space-y-1">
                    <div className="font-medium text-text-muted">{label}</div>
                    {row.actual !== undefined && (
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                        <span className="text-text-secondary">Actual Close</span>
                        <span className="font-semibold text-text-primary">
                          {formatCurrency(row.actual, currency)}
                        </span>
                      </div>
                    )}
                    {row.predicted !== undefined && (
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
                        <span className="text-accent-primary">Predicted</span>
                        <span className="font-semibold text-accent-primary">
                          {formatCurrency(row.predicted, currency)}
                        </span>
                      </div>
                    )}
                    {showUncertainty && row.lowerBound !== undefined && row.upperBound !== undefined && (
                      <div className="flex items-center justify-between gap-4 font-mono tabular-nums text-[11px] text-text-muted">
                        <span>Interval</span>
                        <span>
                          {formatCurrency(row.lowerBound, currency)} – {formatCurrency(row.upperBound, currency)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              }}
            />
            <ReferenceLine
              x={boundaryDate}
              stroke="#8B5CF6"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: 'Forecast Start',
                position: 'top',
                fill: '#8B5CF6',
                fontSize: 11,
              }}
            />
            {showUncertainty && (
              <Area
                type="monotone"
                dataKey="bandRange"
                stroke="none"
                fill={`url(#band-${bandId})`}
                isAnimationActive={false}
              />
            )}
            <Line
              type="monotone"
              dataKey="actual"
              stroke={isDark ? '#F8FAFC' : '#0F172A'}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#3987FF"
              strokeWidth={2.25}
              strokeDasharray="6 4"
              dot={false}
              activeDot={{ r: 4, fill: '#3987FF' }}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
