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
  good: 'text-[#16A34A] dark:text-emerald-400',
  warn: 'text-[#CA8A04] dark:text-amber-400',
  bad:  'text-[#EF4444] dark:text-red-400',
};

const TREND_ICONS = {
  up:      '↑',
  down:    '↓',
  neutral: '→',
};

export function MetricCard({ label, value, unit, trend, trendLabel, status = 'good', icon, className }: MetricCardProps) {
  return (
    <div className={clsx(
      'rounded-none border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-5',
      'transition-colors duration-150',
      className,
    )}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-[11px] font-extrabold text-[var(--nt-text-muted)] tracking-widest uppercase font-body">{label}</span>
        {icon && <span className="text-[var(--nt-text-muted)]">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={clsx('text-4xl font-black font-display tracking-tight leading-none tabular-nums', STATUS_COLORS[status])}>
          {value}
        </span>
        {unit && <span className="text-xs text-[var(--nt-text-muted)] font-mono uppercase">{unit}</span>}
      </div>
      {(trend || trendLabel) && (
        <div className="mt-3 pt-2 border-t border-[#E5E5E5] dark:border-[#262626] flex items-center gap-1.5 text-xs text-[var(--nt-text-muted)] font-body">
          {trend && (
            <span className={clsx(
              'font-extrabold',
              trend === 'up' ? 'text-[#16A34A]' : trend === 'down' ? 'text-[#EF4444]' : 'text-gray-500'
            )}>
              {TREND_ICONS[trend]}
            </span>
          )}
          {trendLabel && <span className="text-[11px] font-medium">{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}
