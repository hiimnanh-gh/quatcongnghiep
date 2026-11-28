import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  PowerOff,
  RefreshCw,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PRESENTATION_STATUS_CONFIG } from '@/constants/presentationStatus';
import { cn } from '@/utils/cnUtility';

const STATUS_ICONS = {
  check: CheckCircle2,
  powerOff: PowerOff,
  activity: Activity,
  clock: Clock,
  xCircle: XCircle,
  wifiOff: WifiOff,
  help: HelpCircle,
  alertTriangle: AlertTriangle,
  alertOctagon: AlertOctagon,
  wifi: Wifi,
  refresh: RefreshCw,
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px]',
  default: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

/**
 * Presentation status badge reusing Badge and centralized status mappings.
 * @param {object} props
 * @param {string} [props.status]
 * @param {'sm'|'default'|'lg'} [props.size]
 * @param {boolean} [props.showIcon]
 * @param {string} [props.customLabel]
 * @param {string} [props.className]
 */
export function StatusBadge({
  status = 'unknown',
  size = 'default',
  showIcon = true,
  customLabel,
  className,
}) {
  const normalized = typeof status === 'string' ? status.toLowerCase() : 'unknown';
  const config = PRESENTATION_STATUS_CONFIG[normalized] || PRESENTATION_STATUS_CONFIG.unknown;
  const Icon = STATUS_ICONS[config.iconName] || HelpCircle;
  const label = customLabel || config.label;

  return (
    <Badge
      variant={config.badgeVariant}
      className={cn(SIZE_CLASSES[size] || SIZE_CLASSES.default, className)}
    >
      {showIcon && <Icon aria-hidden="true" />}
      <span>{label}</span>
    </Badge>
  );
}
