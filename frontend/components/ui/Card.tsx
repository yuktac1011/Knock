import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'red' | 'green' | 'amber' | 'none';
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg' | 'none';
  featured?: boolean;
}

const GLOW_STYLES = {
  red:   'border-t-4 border-t-[#EF4444]',
  green: 'border-t-4 border-t-[#16A34A]',
  amber: 'border-t-4 border-t-[#CA8A04]',
  none:  '',
};

const PADDING = {
  sm:   'p-3',
  md:   'p-5',
  lg:   'p-6',
  none: '',
};

export function Card({
  children, className, glow = 'none', title, subtitle, action,
  padding = 'md', featured = false,
}: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-none border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)]',
        featured && 'border-t-4 border-t-[#EF4444]',
        GLOW_STYLES[glow],
        className,
      )}
    >
      {(title || action || subtitle) && (
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b-2 border-[#0A0A0A] dark:border-[#262626]">
          <div>
            {title && (
              <h3 className="text-sm font-extrabold uppercase tracking-wider font-display text-[var(--nt-text)]">
                {title}
              </h3>
            )}
            {subtitle && <p className="text-xs text-[var(--nt-text-muted)] font-body mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={PADDING[padding]}>{children}</div>
    </div>
  );
}
