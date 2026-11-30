import { badgeVariants } from '@/components/ui/badgeVariants';
import { cn } from '@/utils/cnUtility';

/**
 * Compact generic badge primitive.
 * @param {object} props
 * @param {string} [props.className]
 * @param {'default'|'secondary'|'outline'|'success'|'warning'|'destructive'|'info'|'neutral'} [props.variant]
 */
export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
