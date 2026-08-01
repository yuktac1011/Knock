import { clsx } from 'clsx';
import { TrustState, Verdict, IncidentSeverity } from '@/lib/types';

type BadgeVariant = TrustState | Verdict | IncidentSeverity | 'valid' | 'unsigned' | 'tampered' | 'expired' | 'mock' | 'live' | 'neutral';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  pulse?: boolean;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  // Trust states
  trusted:     'bg-emerald-100 text-emerald-800 border-emerald-200',
  flagged:     'bg-amber-100 text-amber-800 border-amber-200',
  blocked:     'bg-red-100 text-red-800 border-red-200',
  quarantined: 'bg-purple-100 text-purple-800 border-purple-200',
  // Verdicts
  ALLOW:   'bg-emerald-100 text-emerald-800 border-emerald-200',
  FLAGGED: 'bg-amber-100 text-amber-800 border-amber-200',
  BLOCK:   'bg-red-100 text-red-800 border-red-200',
  // Severity
  low:      'bg-blue-100 text-blue-800 border-blue-200',
  medium:   'bg-amber-100 text-amber-800 border-amber-200',
  high:     'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200',
  // Signature status
  valid:    'bg-emerald-100 text-emerald-800 border-emerald-200',
  unsigned: 'bg-gray-100 text-gray-700 border-gray-200',
  tampered: 'bg-red-100 text-red-800 border-red-200',
  expired:  'bg-orange-100 text-orange-800 border-orange-200',
  // WS status
  live:    'bg-emerald-100 text-emerald-800 border-emerald-200',
  mock:    'bg-blue-100 text-blue-800 border-blue-200',
  neutral: 'bg-gray-100 text-gray-700 border-gray-200',
};

export function Badge({ variant, children, className, pulse }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        VARIANT_STYLES[variant] ?? VARIANT_STYLES.neutral,
        className,
      )}
    >
      {pulse && (
        <span className={clsx(
          'w-1.5 h-1.5 rounded-full animate-live-blink',
          variant === 'trusted' || variant === 'ALLOW' || variant === 'live' ? 'bg-emerald-500' :
          variant === 'flagged' || variant === 'FLAGGED' ? 'bg-amber-500' : 'bg-red-500',
        )} />
      )}
      {children}
    </span>
  );
}
