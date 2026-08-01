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
  // Brand red primary (Dashboard & key CTAs)
  primary:
    'bg-[#C41E3A] text-white hover:bg-[#9F1239] border-transparent shadow-sm focus-visible:ring-[#C41E3A]',

  // Mercury dark primary (Landing page secondary CTAs)
  'landing-primary':
    'bg-[#111827] text-white hover:bg-[#1F2937] border-transparent shadow-sm focus-visible:ring-[#111827]',

  // Secondary surface button
  secondary:
    'bg-white text-[#111827] hover:bg-gray-50 border-[#E5E7EB] dark:bg-[#252836] dark:text-gray-200 dark:hover:bg-[#2D3148] dark:border-[#2D3148] shadow-sm',

  // Danger destructive action
  danger:
    'bg-[#991B1B] text-white hover:bg-[#7F1D1D] border-[#C41E3A]/40 shadow-sm focus-visible:ring-[#C41E3A]',

  // Ghost text-only button
  ghost:
    'bg-transparent text-gray-400 hover:text-white hover:bg-white/5 border-transparent',

  // Outline button
  outline:
    'bg-transparent text-[#C41E3A] hover:bg-[#C41E3A]/10 border-[#C41E3A]/40 hover:border-[#C41E3A]',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-xl font-semibold',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, children, className, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(
          'inline-flex items-center justify-center font-medium border shrink-0',
          'transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          VARIANT_STYLES[variant],
          SIZE_STYLES[size],
          className,
        )}
        {...props}
      >
        {loading ? (
          <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
        ) : icon}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
