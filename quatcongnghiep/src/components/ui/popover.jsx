import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '@/utils/cnUtility';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export function PopoverContent({ className, align = 'center', sideOffset = 6, ...props }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'border-border-default bg-bg-elevated text-text-primary z-50 w-72 rounded-[var(--radius-md)] border p-4 shadow-[var(--shadow-dropdown)] outline-none',
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
