import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { cn } from '@/utils/cnUtility';

/**
 * Header connection indicator displaying explicit device/gateway status.
 * @param {object} props
 * @param {'connected'|'disconnected'|'connecting'|'reconnecting'|'stale'|'unknown'} [props.status]
 * @param {Date|string|number|null} [props.lastSeen]
 * @param {string} [props.className]
 */
export function HeaderConnectionStatus({ status = 'disconnected', lastSeen, className }) {
  return (
    <div
      className={cn(
        'border-border-default bg-bg-surface hidden h-9 items-center rounded-[var(--radius-md)] border px-2.5 md:inline-flex',
        className
      )}
    >
      <ConnectionIndicator status={status} lastSeen={lastSeen} size="sm" />
    </div>
  );
}
