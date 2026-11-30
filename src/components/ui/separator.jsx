import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { cn } from '@/utils/cnUtility';

/**
 * Horizontal or vertical divider primitive.
 */
export function Separator({ className, orientation = 'horizontal', decorative = true, ...props }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'bg-border-default shrink-0',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className
      )}
      {...props}
    />
  );
}
