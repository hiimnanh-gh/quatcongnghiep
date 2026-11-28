import { Clock, HelpCircle, Loader2, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CONNECTION_STATUS_CONFIG } from '@/constants/presentationStatus';
import { cn } from '@/utils/cnUtility';
import { formatDateTime } from '@/utils/formatDateTime';

const CONNECTION_ICONS = {
  wifi: Wifi,
  wifiOff: WifiOff,
  loader: Loader2,
  refresh: RefreshCw,
  clock: Clock,
  help: HelpCircle,
};

/**
 * Explicit connection indicator independent of WebSocket/MQTT implementations.
 * @param {object} props
 * @param {'connected'|'disconnected'|'connecting'|'reconnecting'|'stale'|'unknown'} [props.status]
 * @param {boolean} [props.showLabel]
 * @param {'sm'|'default'} [props.size]
 * @param {Date|string|number|null} [props.lastSeen]
 * @param {string} [props.className]
 */
export function ConnectionIndicator({
  status = 'unknown',
  showLabel = true,
  size = 'default',
  lastSeen,
  className,
}) {
  const normalized = typeof status === 'string' ? status.toLowerCase() : 'unknown';
  const config = CONNECTION_STATUS_CONFIG[normalized] || CONNECTION_STATUS_CONFIG.unknown;
  const Icon = CONNECTION_ICONS[config.iconName] || HelpCircle;
  const formattedLastSeen = lastSeen ? formatDateTime(lastSeen, { includeSeconds: true }) : null;
  const ariaLabel = formattedLastSeen
    ? `${config.label} (Lần cuối: ${formattedLastSeen})`
    : config.label;

  const indicator = (
    <span
      role="status"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1.5 font-medium',
        size === 'sm' ? 'text-xs' : 'text-sm',
        className
      )}
      style={{ color: `var(${config.fgToken})` }}
    >
      <Icon
        className={cn(
          size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4',
          normalized === 'connecting' && 'animate-spin'
        )}
        aria-hidden="true"
      />
      {showLabel && <span>{config.label}</span>}
    </span>
  );

  if (!formattedLastSeen) {
    return indicator;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{indicator}</TooltipTrigger>
        <TooltipContent>
          <span>
            {config.label} • {formattedLastSeen}
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
