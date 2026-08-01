import { clsx } from 'clsx';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  status?: 'good' | 'warn' | 'bad';
  icon?: React.ReactNode;
  className?: string;
}

const STATUS_COLORS = {
  good:    'text-[#059669]',
  warn:    'text-[#D97706]',
  bad:     'text-[#C41E3A]',
};

const TREND_ICONS = {
  up:      '↑',
  down:    '↓',
  neutral: '→',
};

export function MetricCard({ label, value, unit, trend, trendLabel, status = 'good', icon, className }: MetricCardProps) {
  return (
    <div className={clsx(
      'rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)] p-5',
      'shadow-sm hover:shadow-md transition-shadow duration-200',
      className,
    )}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-[var(--nt-text-muted)] uppercase tracking-wider">{label}</span>
        {icon && <span className="text-[var(--nt-text-muted)]">{icon}</span>}
      </div>
      <div className="flex items-end gap-2">
        <span className={clsx('text-3xl font-bold tabular-nums leading-none', STATUS_COLORS[status])}>
          {value}
        </span>
        {unit && <span className="text-sm text-[var(--nt-text-muted)] mb-0.5">{unit}</span>}
      </div>
      {(trend || trendLabel) && (
        <div className="mt-2 flex items-center gap-1 text-xs text-[var(--nt-text-muted)]">
          {trend && (
            <span className={clsx(
              trend === 'up' ? 'text-[#059669]' : trend === 'down' ? 'text-[#C41E3A]' : 'text-[#6B7280]'
            )}>
              {TREND_ICONS[trend]}
            </span>
          )}
          {trendLabel && <span>{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}
