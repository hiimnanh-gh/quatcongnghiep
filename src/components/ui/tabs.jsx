import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/utils/cnUtility';

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'border-border-default bg-bg-muted text-text-secondary inline-flex max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-md)] border p-1',
        className
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        'transition-interactive data-[state=active]:bg-bg-surface data-[state=active]:text-text-primary inline-flex min-h-[34px] items-center justify-center rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-[var(--shadow-sm)]',
        className
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('mt-3 outline-none', className)}
      {...props}
    />
  );
}
