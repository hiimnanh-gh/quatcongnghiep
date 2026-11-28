import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible checkbox primitive supporting checked, unchecked, and indeterminate states.
 * @param {object} props
 * @param {string} [props.className]
 */
export function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'transition-interactive border-border-strong bg-bg-surface data-[state=checked]:border-brand-primary data-[state=checked]:bg-brand-primary data-[state=checked]:text-brand-primary-foreground data-[state=indeterminate]:border-brand-primary data-[state=indeterminate]:bg-brand-primary data-[state=indeterminate]:text-brand-primary-foreground peer flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[4px] border shadow-[var(--shadow-sm)] disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        {props.checked === 'indeterminate' ? (
          <Minus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        ) : (
          <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
