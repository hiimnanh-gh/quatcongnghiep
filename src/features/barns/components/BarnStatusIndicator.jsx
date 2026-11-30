import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { Badge } from '@/components/ui/badge';
import { BARN_HEALTH_STATUS } from '@/features/barns/utils/barnSelectors';

/**
 * Displays barn connection status, operational health, and equipment fault count separately.
 */
export function BarnStatusIndicator({ connectionStatus, operationalHealth, faultedFanCount = 0 }) {
  const isNormal = operationalHealth === BARN_HEALTH_STATUS.NORMAL;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ConnectionIndicator status={connectionStatus} size="sm" />

      <Badge variant={isNormal ? 'success' : 'warning'} className="gap-1 px-2 py-0.5 text-[11px]">
        {isNormal ? (
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        )}
        <span>{isNormal ? 'Bình thường' : 'Cần chú ý'}</span>
      </Badge>

      {faultedFanCount > 0 && (
        <Badge variant="destructive" className="gap-1 px-2 py-0.5 text-[11px]">
          <XCircle className="h-3 w-3" aria-hidden="true" />
          <span>{faultedFanCount} quạt lỗi</span>
        </Badge>
      )}
    </div>
  );
}
