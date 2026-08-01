import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  /** Add a glowing left border in the given color */
  glow?: 'red' | 'green' | 'amber' | 'none';
  title?: string;
  action?: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg' | 'none';
}

const GLOW_STYLES = {
  red:   'border-l-4 border-l-[#C41E3A]',
  green: 'border-l-4 border-l-[#059669]',
  amber: 'border-l-4 border-l-[#D97706]',
  none:  '',
};

const PADDING = {
  sm:   'p-3',
  md:   'p-5',
  lg:   'p-6',
  none: '',
};

export function Card({ children, className, glow = 'none', title, action, padding = 'md' }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-xl border border-[var(--nt-border)] bg-[var(--nt-surface)]',
        'shadow-sm transition-shadow duration-200 hover:shadow-md',
        GLOW_STYLES[glow],
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--nt-border)]">
          {title && <h3 className="text-sm font-semibold text-[var(--nt-text)]">{title}</h3>}
          {action}
        </div>
      )}
      <div className={PADDING[padding]}>{children}</div>
    </div>
  );
}
