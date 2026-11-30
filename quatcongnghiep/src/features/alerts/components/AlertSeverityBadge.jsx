import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ALERT_SEVERITY } from '@/constants/alertSeverity';
import { getAlertSeverityMeta } from '@/features/alerts/utils/alertFormatters';

/**
 * Semantic severity badge pairing icon + Vietnamese label (never relies on color alone).
 */
export function AlertSeverityBadge({ severity }) {
  const meta = getAlertSeverityMeta(severity);
  const Icon =
    severity === ALERT_SEVERITY.CRITICAL
      ? ShieldAlert
      : severity === ALERT_SEVERITY.WARNING
        ? AlertTriangle
        : Info;

  return (
    <Badge variant={meta.variant} className="gap-1 px-2 py-0.5 text-[11px]">
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </Badge>
  );
}

