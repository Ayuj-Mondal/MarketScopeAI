import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { DailySentimentPoint } from '../../types';

export function SentimentDonutChart({
  positive,
  neutral,
  negative,
}: {
  positive: number;
  neutral: number;
  negative: number;
}) {
  const data = [
    { name: 'Positive', value: positive, color: '#22C55E' },
    { name: 'Neutral', value: neutral, color: '#94A3B8' },
    { name: 'Negative', value: negative, color: '#EF4444' },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-xs text-text-muted">
        No articles in selected filter.
      </div>
    );
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={76}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as { name: string; value: number };
              return (
                <div className="rounded-lg border border-border-subtle bg-bg-card px-3 py-1.5 text-xs shadow">
                  <span className="font-semibold text-text-primary">{p.name}: </span>
                  <span className="font-mono tabular-nums text-text-secondary">{p.value} articles</span>
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailySentimentTrendChart({ data }: { data: DailySentimentPoint[] }) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 10, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="date" tick={{ fill: tickColor, fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis
            domain={[-1, 1]}
            ticks={[-0.5, 0, 0.5]}
            tick={{ fill: tickColor, fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <ReferenceLine y={0} stroke={tickColor} strokeDasharray="3 3" strokeOpacity={0.5} />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as DailySentimentPoint;
              return (
                <div className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs shadow space-y-0.5 font-mono tabular-nums">
                  <div className="font-sans text-text-muted">{label}</div>
                  <div className="text-text-primary">Avg Score: {p.avgScore.toFixed(2)}</div>
                  <div className="text-positive">Positive: {p.positive}</div>
                  <div className="text-text-secondary">Neutral: {p.neutral}</div>
                  <div className="text-negative">Negative: {p.negative}</div>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="avgScore"
            stroke="#3987FF"
            strokeWidth={2}
            fill="#3987FF"
            fillOpacity={0.14}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SentimentVsReturnChart({ data }: { data: DailySentimentPoint[] }) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="date" tick={{ fill: tickColor, fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis
            yAxisId="score"
            domain={[-0.6, 0.6]}
            tick={{ fill: tickColor, fontSize: 10 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            yAxisId="ret"
            orientation="right"
            tick={{ fill: tickColor, fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <ReferenceLine yAxisId="score" y={0} stroke={tickColor} strokeOpacity={0.35} />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as DailySentimentPoint;
              return (
                <div className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-xs shadow space-y-1 font-mono tabular-nums">
                  <div className="font-sans font-medium text-text-muted">{label}</div>
                  <div className="text-accent-primary">Sentiment Score: {p.avgScore.toFixed(2)}</div>
                  <div className={p.stockReturnPct >= 0 ? 'text-positive' : 'text-negative'}>
                    Subsequent Return: {p.stockReturnPct >= 0 ? '+' : ''}
                    {p.stockReturnPct.toFixed(2)}%
                  </div>
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar yAxisId="score" dataKey="avgScore" name="Daily Sentiment Score" barSize={14} radius={[3, 3, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell
                key={idx}
                fill={entry.avgScore >= 0 ? 'rgba(57, 135, 255, 0.65)' : 'rgba(239, 68, 68, 0.65)'}
              />
            ))}
          </Bar>
          <Line
            yAxisId="ret"
            type="monotone"
            dataKey="stockReturnPct"
            name="Subsequent Return (%)"
            stroke="#8B5CF6"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
