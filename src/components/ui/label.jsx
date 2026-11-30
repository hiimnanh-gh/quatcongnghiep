import * as LabelPrimitive from '@radix-ui/react-label';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible form label primitive.
 * @param {object} props
 * @param {string} [props.className]
 * @param {boolean} [props.required]
 */
export function Label({ className, required = false, children, ...props }) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        'text-text-primary inline-flex items-center gap-1 text-sm leading-none font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:text-text-disabled',
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="text-status-fault" aria-hidden="true">
          *
        </span>
      )}
    </LabelPrimitive.Root>
  );
}
