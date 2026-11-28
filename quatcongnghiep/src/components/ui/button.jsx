import { Slot } from '@radix-ui/react-slot';
import { Loader2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { cn } from '@/utils/cnUtility';

/**
 * Reusable button primitive supporting variants, sizes, icons, and loading state.
 * @param {object} props
 * @param {string} [props.className]
 * @param {'default'|'secondary'|'outline'|'ghost'|'destructive'|'link'} [props.variant]
 * @param {'sm'|'default'|'lg'|'icon'} [props.size]
 * @param {boolean} [props.asChild]
 * @param {boolean} [props.isLoading]
 * @param {import('react').ReactNode} [props.leadingIcon]
 * @param {import('react').ReactNode} [props.trailingIcon]
 */
export function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  isLoading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  children,
  type = 'button',
  ...props
}) {
  const Comp = asChild ? Slot : 'button';

  if (asChild) {
    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      data-slot="button"
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leadingIcon || null
      )}
      {children}
      {!isLoading && trailingIcon ? trailingIcon : null}
    </Comp>
  );
}
