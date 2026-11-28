import { FlaskConical } from 'lucide-react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { Badge } from '@/components/ui/badge';
import { envConfig } from '@/config/envConfig';

/**
 * Header connection and simulation indicator for Barn SCADA schematic.
 */
export function ScadaConnectionIndicator({ gateway, isFictionalDemo = false }) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ConnectionIndicator status={gateway?.connectionStatus || 'unknown'} size="sm" />
      {(isMockMode || isFictionalDemo) && (
        <Badge variant="info" className="gap-1 px-2 py-0.5 text-[11px]">
          <FlaskConical className="h-3 w-3" aria-hidden="true" />
          <span>Sơ đồ mô phỏng 2D</span>
        </Badge>
      )}
    </div>
  );
}
