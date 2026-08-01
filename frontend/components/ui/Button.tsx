import { clsx } from 'clsx';
import { ButtonHTMLAttributes, forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'landing-primary';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  // VoiceBox Primary: Stark black, hover aggressive red (#EF4444)
  primary:
    'bg-[#0A0A0A] text-[#FAFAFA] border-2 border-[#0A0A0A] hover:bg-[#EF4444] hover:border-[#EF4444] active:bg-[#DC2626]',

  // VoiceBox Landing Primary: Same stark black with red hover
  'landing-primary':
    'bg-[#0A0A0A] text-[#FAFAFA] border-2 border-[#0A0A0A] hover:bg-[#EF4444] hover:border-[#EF4444] active:bg-[#DC2626]',

  // VoiceBox Secondary: Transparent background, black border & text, hover fill black
  secondary:
    'bg-transparent text-[#0A0A0A] dark:text-[#FAFAFA] border-2 border-[#0A0A0A] dark:border-[#FAFAFA] hover:bg-[#0A0A0A] hover:text-[#FAFAFA] dark:hover:bg-[#FAFAFA] dark:hover:text-[#0A0A0A]',

  // VoiceBox Destructive / Danger: Aggressive Red background
  danger:
    'bg-[#EF4444] text-[#FAFAFA] border-2 border-[#EF4444] hover:bg-[#DC2626] hover:border-[#DC2626] active:bg-[#B91C1C]',

  // VoiceBox Ghost: Text only with red hover
  ghost:
    'bg-transparent text-[#0A0A0A] dark:text-[#FAFAFA] border-2 border-transparent hover:text-[#EF4444]',

  // VoiceBox Outline: Red outline button
  outline:
    'bg-transparent text-[#EF4444] border-2 border-[#EF4444] hover:bg-[#EF4444] hover:text-[#FAFAFA]',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 font-bold tracking-[0.06em] uppercase',
  md: 'h-10 px-5 text-sm gap-2 font-bold tracking-[0.06em] uppercase',
  lg: 'h-12 px-7 text-base gap-2.5 font-extrabold tracking-[0.06em] uppercase',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, children, className, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(
          'inline-flex items-center justify-center rounded-none font-body border-2 shrink-0',
          'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0A0A0A]',
          'disabled:opacity-35 disabled:cursor-not-allowed',
          VARIANT_STYLES[variant],
          SIZE_STYLES[size],
          className,
        )}
        {...props}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent animate-spin" />
        ) : icon}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
