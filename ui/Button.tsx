import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { LucideProps } from 'lucide-react';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'disabled' | 'children'> {
  variant?: 'filled' | 'tonal' | 'outlined' | 'danger' | 'warning' | 'text';
  // FIX: Added 'sm' to the size prop to allow for smaller buttons.
  size?: 'sm' | 'md';
  icon?: React.ComponentType<LucideProps> | (() => React.ReactElement);
  iconOnly?: boolean;
  'aria-label': string;
  disabled?: boolean;
  children?: React.ReactNode;
}

const Button = ({
  children,
  variant = 'filled',
  size = 'md',
  icon: Icon,
  iconOnly = false,
  className = '',
  disabled = false,
  ...props
}: ButtonProps): React.ReactElement => {
  const baseClasses = `inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-md)] transition-all duration-200 focus:outline-none focus-visible:ring-4`;

  const sizeClasses = {
    md: `px-6 h-12 text-base`,
    // FIX: Added styles for the 'sm' button size.
    sm: `px-4 h-9 text-sm`,
    iconMd: `w-12 h-12`,
    // FIX: Added styles for the 'sm' icon-only button size.
    iconSm: `w-9 h-9`,
  };

  const variantClasses = {
    filled: `bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:bg-[var(--color-primary-hover)]
             focus-visible:ring-[var(--color-primary)]/50
             disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed`,

    tonal: `bg-[var(--color-primary-light)] text-[var(--color-primary-text)]
            hover:bg-opacity-75
            focus-visible:ring-[var(--color-primary)]/50
            disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed`,

    outlined: `bg-transparent border-2 border-[var(--color-primary)] text-[var(--color-primary)]
               hover:bg-[var(--color-primary-light)]
               focus-visible:ring-[var(--color-primary)]/50
               disabled:border-slate-200 dark:disabled:border-slate-700 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed`,

    danger: `bg-[var(--color-danger)] text-white shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]
             focus-visible:ring-[var(--color-danger)]/50
             disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed`,

    warning: `bg-[var(--color-warning)] text-[var(--color-warning-text)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]
             focus-visible:ring-[var(--color-warning)]/50
             disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed`,

    text: `bg-transparent text-[var(--color-text-secondary)]
           hover:bg-[var(--color-border-light)] hover:text-[var(--color-text-primary)]
           disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed`,
  };

  // FIX: Updated logic to correctly apply size classes for both 'sm' and 'md'.
  let currentSizeClass;
  if (iconOnly) {
    currentSizeClass = size === 'sm' ? sizeClasses.iconSm : sizeClasses.iconMd;
  } else {
    currentSizeClass = size === 'sm' ? sizeClasses.sm : sizeClasses.md;
  }

  return (
    <motion.button
      whileHover={!disabled ? { y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.98, y: -1 } : {}}
      className={`${baseClasses} ${currentSizeClass} ${variantClasses[variant]} ${className}`}
      disabled={disabled}
      aria-disabled={disabled}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : 18} />}
      {!iconOnly && children}
    </motion.button>
  );
};

export default Button;
