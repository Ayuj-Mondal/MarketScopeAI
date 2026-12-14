import { CurrencyCode, ForecastHorizon } from '../types';

export function formatCurrency(value: number, currency: CurrencyCode = 'INR', decimals = 2): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSignedPercent(value: number, decimals = 2): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatSignedNumber(value: number, decimals = 2): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${formatNumber(value, decimals)}`;
}

export function formatVolume(volume: number): string {
  if (volume >= 1_000_000_000) return `${(volume / 1_000_000_000).toFixed(2)}B`;
  if (volume >= 1_000_000) return `${(volume / 1_000_000).toFixed(2)}M`;
  if (volume >= 1_000) return `${(volume / 1_000).toFixed(1)}K`;
  return volume.toString();
}

export function getHorizonLabel(horizon: ForecastHorizon): string {
  const map: Record<ForecastHorizon, string> = {
    '1d': '1 Session',
    '3d': '3 Sessions',
    '7d': '7 Sessions',
    '15d': '15 Sessions',
    '30d': '30 Sessions',
    '3m': '3 Months',
    '6m': '6 Months',
  };
  return map[horizon];
}

export function getHorizonSessions(horizon: ForecastHorizon): number {
  const map: Record<ForecastHorizon, number> = {
    '1d': 1,
    '3d': 3,
    '7d': 7,
    '15d': 15,
    '30d': 30,
    '3m': 63,
    '6m': 126,
  };
  return map[horizon];
}
