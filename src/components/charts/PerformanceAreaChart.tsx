import { useId } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { CurrencyCode } from '../../types';
import { formatNumber } from '../../utils/format';

interface PerformanceAreaChartProps {
  data: { date: string; value: number }[];
  currency: CurrencyCode;
  positive: boolean;
  indexName: string;
}

export function PerformanceAreaChart({
  data,
  currency,
  positive,
  indexName,
}: PerformanceAreaChartProps) {
  const { settings } = useApp();
  const gradientId = useId().replace(/:/g, '');
  const isDark = settings.theme === 'dark';

  const strokeColor = positive ? '#3987FF' : '#EF4444';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-[300px] sm:h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id={`perf-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity={0.28} />
              <stop offset="100%" stopColor={strokeColor} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="date"
            stroke={tickColor}
            tick={{ fill: tickColor, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis
            domain={['auto', 'auto']}
            stroke={tickColor}
            tick={{ fill: tickColor, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={68}
            tickFormatter={(v) => formatNumber(Number(v), 0)}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload || !payload.length) return null;
              const val = Number(payload[0].value);
              return (
                <div className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 shadow-lg text-xs">
                  <div className="text-text-muted mb-0.5">{label}</div>
                  <div className="font-semibold text-text-primary font-mono tabular-nums">
                    {indexName}: {currency === 'INR' ? '₹' : '$'}
                    {formatNumber(val, 2)}
                  </div>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={strokeColor}
            strokeWidth={2}
            fill={`url(#perf-${gradientId})`}
            activeDot={{ r: 4, strokeWidth: 2, stroke: isDark ? '#101827' : '#ffffff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
