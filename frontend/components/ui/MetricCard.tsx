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
  good: 'text-[#059669]',
  warn: 'text-[#D97706]',
  bad:  'text-[#C41E3A]',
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
      'shadow-[var(--nt-shadow-sm)] hover:shadow-[var(--nt-shadow-md)] transition-all duration-200',
      className,
    )}>
      <div className="flex items-start justify-between mb-2.5">
        <span className="text-[11px] font-semibold text-[var(--nt-text-muted)] tracking-wider uppercase">{label}</span>
        {icon && <span className="text-[var(--nt-text-muted)]">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={clsx('text-3xl font-black tabular-nums tracking-tight leading-none', STATUS_COLORS[status])}>
          {value}
        </span>
        {unit && <span className="text-xs text-[var(--nt-text-muted)] font-mono">{unit}</span>}
      </div>
      {(trend || trendLabel) && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--nt-text-muted)]">
          {trend && (
            <span className={clsx(
              'font-bold',
              trend === 'up' ? 'text-[#059669]' : trend === 'down' ? 'text-[#C41E3A]' : 'text-gray-500'
            )}>
              {TREND_ICONS[trend]}
            </span>
          )}
          {trendLabel && <span className="text-[11px]">{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}
