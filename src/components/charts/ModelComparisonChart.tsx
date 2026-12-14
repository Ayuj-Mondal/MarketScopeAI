import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ModelMetricRow } from '../../types';

interface ModelComparisonChartProps {
  rows: ModelMetricRow[];
  metric: 'mae' | 'directional';
}

export function ModelComparisonChart({ rows, metric }: ModelComparisonChartProps) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94A3B8' : '#64748B';

  const evaluated = rows.filter((r) => r.status === 'Evaluated');
  const naiveRow = evaluated.find((r) => r.modelId === 'naive');

  const data = evaluated.map((r) => ({
    name: r.modelName.replace('Histogram Gradient Boosting', 'HistGB').replace('Exponential Smoothing', 'ExpSmooth').replace('Ridge Regression', 'Ridge').replace('Seasonal Naive', 'Seas. Naive'),
    fullName: r.modelName,
    validationMae: r.validationMae,
    testMae: r.testMae,
    directionalAccuracy: r.directionalAccuracy,
    isSelected: r.isSelected,
    beatsNaive: r.beatsNaive,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 14, bottom: 24, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: tickColor, fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={-22}
            textAnchor="end"
            height={52}
          />
          <YAxis
            tick={{ fill: tickColor, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            domain={metric === 'directional' ? [40, 75] : [0, 'auto']}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload;
              return (
                <div className="rounded-lg border border-border-subtle bg-bg-card px-3 py-2 shadow-lg text-xs space-y-1">
                  <div className="font-semibold text-text-primary">
                    {p.fullName} {p.isSelected ? '(Selected)' : ''}
                  </div>
                  {metric === 'mae' ? (
                    <div className="font-mono tabular-nums space-y-0.5">
                      <div className="text-accent-primary">Validation MAE: {p.validationMae}</div>
                      <div className="text-accent-secondary">Test MAE: {p.testMae}</div>
                    </div>
                  ) : (
                    <div className="font-mono tabular-nums text-positive">
                      Directional Accuracy: {p.directionalAccuracy}%
                    </div>
                  )}
                </div>
              );
            }}
          />
          {metric === 'mae' && naiveRow && (
            <ReferenceLine
              y={naiveRow.validationMae}
              stroke="#F59E0B"
              strokeDasharray="4 4"
              label={{ value: 'Naive Val MAE', position: 'insideTopRight', fill: '#F59E0B', fontSize: 10 }}
            />
          )}
          {metric === 'directional' && (
            <ReferenceLine
              y={50}
              stroke="#94A3B8"
              strokeDasharray="4 4"
              label={{ value: '50% Random Baseline', position: 'insideTopRight', fill: '#94A3B8', fontSize: 10 }}
            />
          )}
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {metric === 'mae' ? (
            <>
              <Bar dataKey="validationMae" name="Validation MAE" radius={[4, 4, 0, 0]} maxBarSize={22}>
                {data.map((entry, idx) => (
                  <Cell key={idx} fill={entry.isSelected ? '#22C55E' : '#3987FF'} />
                ))}
              </Bar>
              <Bar dataKey="testMae" name="Test MAE" fill="#8B5CF6" fillOpacity={0.75} radius={[4, 4, 0, 0]} maxBarSize={22} />
            </>
          ) : (
            <Bar dataKey="directionalAccuracy" name="Directional Accuracy (%)" radius={[4, 4, 0, 0]} maxBarSize={26}>
              {data.map((entry, idx) => (
                <Cell key={idx} fill={entry.isSelected ? '#22C55E' : '#3987FF'} />
              ))}
            </Bar>
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
