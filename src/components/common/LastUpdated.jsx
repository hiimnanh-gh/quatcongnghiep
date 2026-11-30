import { Clock } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSharedTick } from '@/hooks/useSharedTick';
import { cn } from '@/utils/cnUtility';
import {
  formatDateTime,
  formatRelativeTime,
  formatTime,
  parseValidDate,
} from '@/utils/formatDateTime';

/**
 * Displays formatted absolute or relative timestamp with optional explicit stale threshold.
 * @param {object} props
 * @param {Date|string|number|null|undefined} props.timestamp
 * @param {'relative'|'time'|'datetime'} [props.format]
 * @param {boolean} [props.showIcon]
 * @param {boolean} [props.showRelativeTime]
 * @param {number} [props.staleAfter] - Explicit threshold in milliseconds before marking data stale.
 * @param {string} [props.className]
 */
export function LastUpdated({
  timestamp,
  format = 'relative',
  showIcon = true,
  showRelativeTime = true,
  staleAfter,
  className,
}) {
  const parsedDate = parseValidDate(timestamp);
  const useRelative = format === 'relative' && showRelativeTime && Boolean(parsedDate);
  const now = useSharedTick(useRelative || typeof staleAfter === 'number');

  if (!parsedDate) {
    return (
      <span className={cn('text-text-muted inline-flex items-center gap-1.5 text-xs', className)}>
        {showIcon && <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
        <span>Chưa có dữ liệu</span>
      </span>
    );
  }

  const isStale =
    typeof staleAfter === 'number' && staleAfter > 0 && now - parsedDate.getTime() > staleAfter;

  const fullTimestamp = formatDateTime(parsedDate, { includeSeconds: true });
  let displayLabel = fullTimestamp;
  if (isStale) {
    displayLabel = 'Dữ liệu đã cũ';
  } else if (useRelative) {
    displayLabel = formatRelativeTime(parsedDate, { now });
  } else if (format === 'time') {
    displayLabel = `Cập nhật lúc ${formatTime(parsedDate)}`;
  }

  const content = (
    <time
      dateTime={parsedDate.toISOString()}
      title={fullTimestamp}
      className={cn(
        'inline-flex items-center gap-1.5 text-xs',
        isStale ? 'text-[var(--status-warning-fg)] font-medium' : 'text-text-muted',
        className
      )}
    >
      {showIcon && <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{displayLabel}</span>
    </time>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent>{fullTimestamp}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
