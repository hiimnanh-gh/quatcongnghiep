import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cnUtility';

/**
 * Accessible icon-only button primitive reusing Button.
 * @param {object} props
 * @param {string} props.ariaLabel
 * @param {string} [props.title]
 * @param {'ghost'|'outline'|'destructive'|'default'|'secondary'} [props.variant]
 * @param {boolean} [props.isLoading]
 * @param {string} [props.className]
 */
export function IconButton({
  ariaLabel,
  title,
  variant = 'ghost',
  isLoading = false,
  className,
  children,
  ...props
}) {
  return (
    <Button
      variant={variant}
      size="icon"
      isLoading={isLoading}
      aria-label={ariaLabel}
      title={title || ariaLabel}
      className={cn('shrink-0', className)}
      {...props}
    >
      {!isLoading ? children : null}
    </Button>
  );
}
