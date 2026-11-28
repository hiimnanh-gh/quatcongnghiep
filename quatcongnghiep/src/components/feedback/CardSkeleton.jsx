import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cnUtility';

/**
 * Reusable card placeholder skeleton.
 * @param {object} props
 * @param {number} [props.lines]
 * @param {string} [props.className]
 */
export function CardSkeleton({ lines = 3, className }) {
  return (
    <Card className={cn('p-5', className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-8 w-8 rounded-md" />
      </CardHeader>
      <CardContent className="space-y-2.5">
        {Array.from({ length: lines }).map((_, idx) => (
          <Skeleton key={idx} className={idx === lines - 1 ? 'h-4 w-2/3' : 'h-4 w-full'} />
        ))}
      </CardContent>
    </Card>
  );
}
