import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-brand-primary text-brand-primary-foreground',
        secondary: 'border-border-default bg-bg-muted text-text-primary',
        outline: 'border-border-strong bg-transparent text-text-primary',
        success:
          'border-[var(--status-running-border)] bg-[var(--status-running-bg)] text-[var(--status-running-fg)]',
        warning:
          'border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]',
        destructive:
          'border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] text-[var(--status-fault-fg)]',
        info: 'border-[var(--status-starting-border)] bg-[var(--status-starting-bg)] text-[var(--status-starting-fg)]',
        neutral:
          'border-[var(--status-stopped-border)] bg-[var(--status-stopped-bg)] text-[var(--status-stopped-fg)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);
