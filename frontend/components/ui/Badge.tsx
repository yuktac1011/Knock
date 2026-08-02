import { clsx } from 'clsx';
import { TrustState, Verdict, IncidentSeverity } from '@/lib/types';

export type BadgeVariant =
  | TrustState
  | Verdict
  | IncidentSeverity
  | 'valid'
  | 'unsigned'
  | 'tampered'
  | 'expired'
  | 'mock'
  | 'live'
  | 'neutral';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  pulse?: boolean;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  // Trust states
  trusted:     'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A] dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-500',
  flagged:     'bg-[#FEFCE8] text-[#CA8A04] border-[#CA8A04] dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-500',
  blocked:     'bg-[#FEF2F2] text-[#EF4444] border-[#EF4444] dark:bg-red-950/40 dark:text-red-400 dark:border-red-500',
  quarantined: 'bg-[#F3E8FF] text-[#7C3AED] border-[#7C3AED] dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-500',

  // Verdicts (CAPS decisions)
  ALLOW:   'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A] dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-500',
  FLAGGED: 'bg-[#FEFCE8] text-[#CA8A04] border-[#CA8A04] dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-500',
  BLOCK:   'bg-[#FEF2F2] text-[#EF4444] border-[#EF4444] dark:bg-red-950/40 dark:text-red-400 dark:border-red-500',

  // Severity
  low:      'bg-blue-50 text-blue-800 border-blue-600 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-500',
  medium:   'bg-amber-50 text-amber-800 border-amber-600 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-500',
  high:     'bg-orange-50 text-orange-800 border-orange-600 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-500',
  critical: 'bg-red-50 text-red-900 border-red-600 dark:bg-red-950/40 dark:text-red-400 dark:border-red-500',

  // Signature status
  valid:    'bg-emerald-50 text-emerald-800 border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-500',
  unsigned: 'bg-gray-100 text-gray-800 border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
  tampered: 'bg-red-50 text-red-900 border-red-600 dark:bg-red-950/40 dark:text-red-400 dark:border-red-500',
  expired:  'bg-amber-50 text-amber-800 border-amber-600 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-500',

  // Utility / Connection status
  live:    'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A] dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-500',
  mock:    'bg-blue-50 text-blue-800 border-blue-600 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-500',
  neutral: 'bg-gray-100 text-gray-800 border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
};

export function Badge({ variant, children, className, pulse }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-extrabold tracking-wider uppercase border-2 rounded-none shrink-0 font-body',
        VARIANT_STYLES[variant] ?? VARIANT_STYLES.neutral,
        className,
      )}
    >
      {pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-live-blink shrink-0" />
      )}
      {children}
    </span>
  );
}
