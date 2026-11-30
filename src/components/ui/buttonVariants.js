import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'transition-interactive inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm font-semibold whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-brand-primary text-brand-primary-foreground hover:bg-brand-primary-hover shadow-[var(--shadow-sm)]',
        secondary: 'bg-bg-muted text-text-primary hover:bg-bg-hover border border-border-default',
        outline:
          'border border-border-strong bg-bg-surface text-text-primary hover:bg-bg-hover shadow-[var(--shadow-sm)]',
        ghost: 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
        destructive: 'bg-status-fault text-white hover:opacity-90 shadow-[var(--shadow-sm)]',
        link: 'text-brand-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        default: 'h-10 px-4 py-2',
        lg: 'h-11 px-6 text-base',
        icon: 'h-10 w-10 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);
