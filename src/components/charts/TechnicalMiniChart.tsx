import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';

export function RsiMiniChart({ data }: { data: { time: string; value: number }[] }) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="time" hide />
          <YAxis domain={[0, 100]} ticks={[30, 50, 70]} tick={{ fill: tickColor, fontSize: 10 }} axisLine={false} tickLine={false} />
          <ReferenceLine y={70} stroke="#EF4444" strokeDasharray="3 3" strokeOpacity={0.65} />
          <ReferenceLine y={30} stroke="#22C55E" strokeDasharray="3 3" strokeOpacity={0.65} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as { time: string; value: number };
              return (
                <div className="rounded border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs shadow">
                  <div className="text-text-muted">{p.time}</div>
                  <div className="font-mono font-semibold text-text-primary tabular-nums">RSI(14): {p.value}</div>
                </div>
              );
            }}
          />
          <Line type="monotone" dataKey="value" stroke="#3987FF" strokeWidth={1.75} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MacdMiniChart({
  data,
}: {
  data: { time: string; macd: number; signal: number; histogram: number }[];
}) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="time" hide />
          <YAxis tick={{ fill: tickColor, fontSize: 10 }} axisLine={false} tickLine={false} />
          <ReferenceLine y={0} stroke={tickColor} strokeOpacity={0.35} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as { time: string; macd: number; signal: number; histogram: number };
              return (
                <div className="rounded border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs shadow space-y-0.5 font-mono tabular-nums">
                  <div className="text-text-muted font-sans">{p.time}</div>
                  <div className="text-accent-primary">MACD: {p.macd}</div>
                  <div className="text-accent-secondary">Signal: {p.signal}</div>
                  <div className={p.histogram >= 0 ? 'text-positive' : 'text-negative'}>Hist: {p.histogram}</div>
                </div>
              );
            }}
          />
          <Bar dataKey="histogram" barSize={4}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.histogram >= 0 ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)'} />
            ))}
          </Bar>
          <Line type="monotone" dataKey="macd" stroke="#3987FF" strokeWidth={1.6} dot={false} />
          <Line type="monotone" dataKey="signal" stroke="#8B5CF6" strokeWidth={1.4} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
