import { CheckCheck, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { getAlertStatusMeta } from '@/features/alerts/utils/alertFormatters';

/**
 * Lifecycle status badge distinguishing Active, Acknowledged, and Resolved states.
 */
export function AlertStatusBadge({ status }) {
  const meta = getAlertStatusMeta(status);
  const Icon =
    status === ALERT_STATUS.RESOLVED
      ? CheckCheck
      : status === ALERT_STATUS.ACKNOWLEDGED
        ? CheckCircle2
        : Clock;

  return (
    <Badge variant={meta.variant} className="gap-1 px-2 py-0.5 text-[11px]">
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </Badge>
  );
}

