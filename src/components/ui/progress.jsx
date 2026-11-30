import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible progress bar primitive (0 to 100).
 * @param {object} props
 * @param {number} [props.value]
 * @param {string} [props.className]
 */
export function Progress({ className, value = 0, ...props }) {
  const clampedValue = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={clampedValue}
      className={cn(
        'border-border-default bg-bg-muted relative h-2.5 w-full overflow-hidden rounded-full border',
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="bg-brand-primary h-full w-full flex-1 transition-transform duration-[var(--transition-standard)]"
        style={{ transform: `translateX(-${100 - clampedValue}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
