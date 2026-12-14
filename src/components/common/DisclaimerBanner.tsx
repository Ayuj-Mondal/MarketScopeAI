import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DisclaimerBannerProps {
  compact?: boolean;
}

export function DisclaimerBanner({ compact = false }: DisclaimerBannerProps) {
  const { settings } = useApp();
  if (!settings.ui.showDisclaimerBanner) return null;

  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border border-border-subtle bg-bg-card/70 text-text-secondary ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
      }`}
    >
      <ShieldAlert className="h-4 w-4 shrink-0 text-accent-primary mt-0.5" />
      <p className="leading-relaxed">
        MarketScope AI is an educational and analytical tool. Predictions and model comparisons are experimental and
        should not be considered financial or investment advice.{' '}
        <span className="text-text-muted">
          Active mode: {settings.dataMode === 'mock' ? 'Simulated demonstration data' : 'FastAPI backend connection'}.
        </span>
      </p>
    </div>
  );
}
