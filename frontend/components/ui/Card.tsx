import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'red' | 'green' | 'amber' | 'none';
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg' | 'none';
}

const GLOW_STYLES = {
  red:   'border-l-2 border-l-[#C41E3A]',
  green: 'border-l-2 border-l-[#059669]',
  amber: 'border-l-2 border-l-[#D97706]',
  none:  '',
};

const PADDING = {
  sm:   'p-3',
  md:   'p-5',
  lg:   'p-6',
  none: '',
};

export function Card({ children, className, glow = 'none', title, subtitle, action, padding = 'md' }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)]',
        'shadow-[var(--nt-shadow-sm)] hover:shadow-[var(--nt-shadow-md)] transition-all duration-200',
        GLOW_STYLES[glow],
        className,
      )}
    >
      {(title || action || subtitle) && (
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--nt-border)]">
          <div>
            {title && <h3 className="text-sm font-semibold text-[var(--nt-text)]">{title}</h3>}
            {subtitle && <p className="text-[10px] text-[var(--nt-text-muted)] mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={PADDING[padding]}>{children}</div>
    </div>
  );
}
