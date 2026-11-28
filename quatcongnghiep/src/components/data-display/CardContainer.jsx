import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cnUtility';

/**
 * Reusable application-level card composition wrapping Card primitives.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {import('react').ReactNode} [props.icon]
 * @param {import('react').ReactNode} [props.actions]
 * @param {import('react').ReactNode} [props.footer]
 * @param {boolean} [props.loading]
 * @param {string} [props.className]
 * @param {string} [props.contentClassName]
 * @param {import('react').ReactNode} [props.children]
 */
export function CardContainer({
  title,
  description,
  icon,
  actions,
  footer,
  loading = false,
  className,
  contentClassName,
  children,
}) {
  const hasHeader = Boolean(title || description || icon || actions);

  return (
    <Card className={className}>
      {hasHeader && (
        <CardHeader>
          <div className="flex items-start gap-2.5">
            {icon && <span className="text-brand-primary mt-0.5 shrink-0">{icon}</span>}
            <div className="min-w-0 space-y-1">
              {title && <CardTitle>{title}</CardTitle>}
              {description && <CardDescription>{description}</CardDescription>}
            </div>
          </div>
          {actions && <CardAction>{actions}</CardAction>}
        </CardHeader>
      )}

      <CardContent className={cn(contentClassName)}>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : (
          children
        )}
      </CardContent>

      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
}
