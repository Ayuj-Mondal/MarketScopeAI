import { useEffect, useRef, useState } from 'react';
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  IChartApi,
  LineSeries,
  Time,
  UTCTimestamp,
  createChart,
} from 'lightweight-charts';
import { useApp } from '../../context/AppContext';
import { CurrencyCode, OHLCVBar } from '../../types';
import { formatCurrency, formatVolume } from '../../utils/format';

export type MainChartType = 'candlestick' | 'area' | 'line';

interface CandlestickChartProps {
  bars: OHLCVBar[];
  chartType: MainChartType;
  currency: CurrencyCode;
  showSma20?: boolean;
  showEma12?: boolean;
  showBollinger?: boolean;
}

function toChartTime(timeStr: string): Time {
  if (timeStr.length === 10) {
    return timeStr as Time; // YYYY-MM-DD BusinessDay
  }
  const iso = timeStr.replace(' ', 'T') + ':00Z';
  return Math.floor(new Date(iso).getTime() / 1000) as UTCTimestamp;
}

export function CandlestickChart({
  bars,
  chartType,
  currency,
  showSma20 = false,
  showEma12 = false,
  showBollinger = false,
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';

  const latestBar = bars[bars.length - 1];
  const [hoveredBar, setHoveredBar] = useState<OHLCVBar | null>(null);

  useEffect(() => {
    setHoveredBar(null);
  }, [bars]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || bars.length === 0) return;

    const bgColor = isDark ? '#17243A' : '#FFFFFF';
    const textColor = isDark ? '#94A3B8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.06)';
    const borderColor = isDark ? '#24344D' : '#DDE4EF';

    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight,
      layout: {
        background: { type: ColorType.Solid, color: bgColor },
        textColor,
        fontFamily: '"IBM Plex Mono", monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: gridColor },
        horzLines: { color: gridColor },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: isDark ? 'rgba(57, 135, 255, 0.45)' : 'rgba(37, 99, 235, 0.35)',
          labelBackgroundColor: '#3987FF',
        },
        horzLine: {
          color: isDark ? 'rgba(57, 135, 255, 0.45)' : 'rgba(37, 99, 235, 0.35)',
          labelBackgroundColor: '#3987FF',
        },
      },
      rightPriceScale: {
        borderColor,
      },
      timeScale: {
        borderColor,
        timeVisible: bars[0]?.time.length > 10,
      },
      handleScroll: true,
      handleScale: true,
    });

    chartRef.current = chart;

    // Map time -> bar for crosshair readout
    const barByTime = new Map<string, OHLCVBar>();
    bars.forEach((b) => {
      const t = toChartTime(b.time);
      barByTime.set(String(t), b);
    });

    if (chartType === 'candlestick') {
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#22C55E',
        downColor: '#EF4444',
        borderVisible: false,
        wickUpColor: '#22C55E',
        wickDownColor: '#EF4444',
      });
      candleSeries.setData(
        bars.map((b) => ({
          time: toChartTime(b.time),
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
        }))
      );
    } else if (chartType === 'area') {
      const areaSeries = chart.addSeries(AreaSeries, {
        lineColor: '#3987FF',
        topColor: 'rgba(57, 135, 255, 0.32)',
        bottomColor: 'rgba(57, 135, 255, 0.02)',
        lineWidth: 2,
      });
      areaSeries.setData(
        bars.map((b) => ({
          time: toChartTime(b.time),
          value: b.close,
        }))
      );
    } else {
      const lineSeries = chart.addSeries(LineSeries, {
        color: '#3987FF',
        lineWidth: 2,
      });
      lineSeries.setData(
        bars.map((b) => ({
          time: toChartTime(b.time),
          value: b.close,
        }))
      );
    }

    // Volume histogram overlay
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
    volumeSeries.setData(
      bars.map((b) => ({
        time: toChartTime(b.time),
        value: b.volume,
        color: b.close >= b.open ? 'rgba(34, 197, 94, 0.28)' : 'rgba(239, 68, 68, 0.28)',
      }))
    );

    // Optional overlays
    if (showSma20 && bars.length >= 20) {
      const smaSeries = chart.addSeries(LineSeries, {
        color: '#8B5CF6',
        lineWidth: 1,
        priceLineVisible: false,
      });
      const smaData = [];
      for (let i = 19; i < bars.length; i++) {
        const sum = bars.slice(i - 19, i + 1).reduce((a, b) => a + b.close, 0);
        smaData.push({ time: toChartTime(bars[i].time), value: Number((sum / 20).toFixed(2)) });
      }
      smaSeries.setData(smaData);
    }

    if (showEma12 && bars.length >= 12) {
      const emaSeries = chart.addSeries(LineSeries, {
        color: '#F59E0B',
        lineWidth: 1,
        priceLineVisible: false,
      });
      const k = 2 / 13;
      let prev = bars[0].close;
      const emaData = bars.map((b, i) => {
        prev = i === 0 ? b.close : b.close * k + prev * (1 - k);
        return { time: toChartTime(b.time), value: Number(prev.toFixed(2)) };
      });
      emaSeries.setData(emaData);
    }

    if (showBollinger && bars.length >= 20) {
      const upperSeries = chart.addSeries(LineSeries, {
        color: 'rgba(148, 163, 184, 0.65)',
        lineWidth: 1,
        lineStyle: 2,
        priceLineVisible: false,
      });
      const lowerSeries = chart.addSeries(LineSeries, {
        color: 'rgba(148, 163, 184, 0.65)',
        lineWidth: 1,
        lineStyle: 2,
        priceLineVisible: false,
      });
      const upperData = [];
      const lowerData = [];
      for (let i = 19; i < bars.length; i++) {
        const slice = bars.slice(i - 19, i + 1);
        const mean = slice.reduce((a, b) => a + b.close, 0) / 20;
        const std = Math.sqrt(slice.reduce((a, b) => a + (b.close - mean) ** 2, 0) / 20);
        upperData.push({ time: toChartTime(bars[i].time), value: Number((mean + 2 * std).toFixed(2)) });
        lowerData.push({ time: toChartTime(bars[i].time), value: Number((mean - 2 * std).toFixed(2)) });
      }
      upperSeries.setData(upperData);
      lowerSeries.setData(lowerData);
    }

    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        setHoveredBar(null);
        return;
      }
      const matched = barByTime.get(String(param.time));
      if (matched) setHoveredBar(matched);
    });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          chart.applyOptions({
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          });
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [bars, chartType, isDark, showSma20, showEma12, showBollinger]);

  const activeBar = hoveredBar || latestBar;

  return (
    <div className="space-y-2">
      {/* Crosshair OHLC Readout Bar */}
      {activeBar && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums px-1">
          <span className="text-text-muted">{activeBar.time}</span>
          <span>
            <span className="text-text-muted mr-1">O</span>
            <span className="text-text-primary">{formatCurrency(activeBar.open, currency)}</span>
          </span>
          <span>
            <span className="text-text-muted mr-1">H</span>
            <span className="text-text-primary">{formatCurrency(activeBar.high, currency)}</span>
          </span>
          <span>
            <span className="text-text-muted mr-1">L</span>
            <span className="text-text-primary">{formatCurrency(activeBar.low, currency)}</span>
          </span>
          <span>
            <span className="text-text-muted mr-1">C</span>
            <span className={activeBar.close >= activeBar.open ? 'text-positive font-semibold' : 'text-negative font-semibold'}>
              {formatCurrency(activeBar.close, currency)}
            </span>
          </span>
          <span>
            <span className="text-text-muted mr-1">Vol</span>
            <span className="text-text-secondary">{formatVolume(activeBar.volume)}</span>
          </span>
        </div>
      )}

      {/* Lightweight Charts Canvas Container */}
      <div
        ref={containerRef}
        className="h-[360px] sm:h-[420px] w-full rounded-lg overflow-hidden border border-border-subtle"
      />
    </div>
  );
}
