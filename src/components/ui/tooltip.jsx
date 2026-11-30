import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '@/utils/cnUtility';

export function TooltipProvider({ delayDuration = 200, ...props }) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({ className, sideOffset = 6, ...props }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          'border-border-default bg-bg-elevated text-text-primary z-50 max-w-xs rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium shadow-[var(--shadow-dropdown)]',
          className
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}
