import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible toggle switch primitive.
 */
export function Switch({ className, ...props }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'transition-interactive border-transparent data-[state=checked]:bg-brand-primary data-[state=unchecked]:bg-border-strong peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 p-0.5 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'bg-bg-surface pointer-events-none block h-4.5 w-4.5 rounded-full shadow-[var(--shadow-sm)] transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0'
        )}
      />
    </SwitchPrimitive.Root>
  );
}
