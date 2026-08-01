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
  // Trust states (Dashboard & SOC focus)
  trusted:     'bg-[#059669]/15 text-emerald-400 border-[#059669]/40 dark:bg-[#059669]/20 dark:text-emerald-400 dark:border-[#059669]/40',
  flagged:     'bg-[#D97706]/15 text-amber-400 border-[#D97706]/40 dark:bg-[#D97706]/20 dark:text-amber-400 dark:border-[#D97706]/40',
  blocked:     'bg-[#C41E3A]/15 text-red-400 border-[#C41E3A]/40 dark:bg-[#C41E3A]/20 dark:text-red-400 dark:border-[#C41E3A]/40',
  quarantined: 'bg-[#7C3AED]/15 text-purple-400 border-[#7C3AED]/40 dark:bg-[#7C3AED]/20 dark:text-purple-400 dark:border-[#7C3AED]/40',

  // Verdicts (CAPS decisions)
  ALLOW:   'bg-[#059669]/15 text-emerald-400 border-[#059669]/40 dark:bg-[#059669]/20 dark:text-emerald-400 dark:border-[#059669]/40',
  FLAGGED: 'bg-[#D97706]/15 text-amber-400 border-[#D97706]/40 dark:bg-[#D97706]/20 dark:text-amber-400 dark:border-[#D97706]/40',
  BLOCK:   'bg-[#C41E3A]/15 text-red-400 border-[#C41E3A]/40 dark:bg-[#C41E3A]/20 dark:text-red-400 dark:border-[#C41E3A]/40',

  // Severity
  low:      'bg-blue-900/30 text-blue-400 border-blue-700/40',
  medium:   'bg-amber-900/30 text-amber-400 border-amber-700/40',
  high:     'bg-orange-900/30 text-orange-400 border-orange-700/40',
  critical: 'bg-red-900/30 text-red-400 border-red-700/40',

  // Signature status
  valid:    'bg-emerald-900/30 text-emerald-400 border-emerald-700/40',
  unsigned: 'bg-gray-800 text-gray-400 border-gray-700',
  tampered: 'bg-red-900/30 text-red-400 border-red-700/40',
  expired:  'bg-amber-900/30 text-amber-400 border-amber-700/40',

  // Utility / Connection status
  live:    'bg-emerald-950/40 text-emerald-400 border-emerald-800/40',
  mock:    'bg-blue-950/40 text-blue-400 border-blue-800/40',
  neutral: 'bg-gray-800 text-gray-400 border-gray-700',
};

const PULSE_COLORS: Record<string, string> = {
  trusted:     'bg-emerald-400',
  ALLOW:       'bg-emerald-400',
  live:        'bg-emerald-400',
  valid:       'bg-emerald-400',
  flagged:     'bg-amber-400',
  FLAGGED:     'bg-amber-400',
  medium:      'bg-amber-400',
  blocked:     'bg-red-400',
  BLOCK:       'bg-red-400',
  critical:    'bg-red-400',
  tampered:    'bg-red-400',
  quarantined: 'bg-purple-400',
};

export function Badge({ variant, children, className, pulse }: BadgeProps) {
  const pulseColor = PULSE_COLORS[variant] ?? 'bg-gray-400';

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border shrink-0',
        VARIANT_STYLES[variant] ?? VARIANT_STYLES.neutral,
        className,
      )}
    >
      {pulse && (
        <span className={clsx('w-1.5 h-1.5 rounded-full animate-live-blink shrink-0', pulseColor)} />
      )}
      {children}
    </span>
  );
}
