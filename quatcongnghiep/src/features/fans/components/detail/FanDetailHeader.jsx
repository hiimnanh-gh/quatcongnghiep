import { ArrowLeft, Fan, FlaskConical, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';

/**
 * Header for FanDetailPage with back navigation, barn link, status badges, and refresh.
 */
export function FanDetailHeader({ fan, barn, telemetry, isRefreshing = false, onRefresh }) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={ROUTE_PATHS.FANS} className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh sách quạt</span>
          </Link>
        </Button>
        {barn && (
          <Link
            to={`/barns/${barn.id}`}
            className="text-brand-primary text-xs font-medium hover:underline"
          >
            Chuồng: {barn.name} ({barn.code})
          </Link>
        )}
      </div>

      <PageHeader
        icon={<Fan className="h-5 w-5" />}
        title={fan?.name || 'Chi tiết quạt thông gió'}
        description={`Mã thiết bị: ${fan?.code || '—'} · ${fan?.manufacturer || ''} ${fan?.model || ''}`.trim()}
        secondaryActions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={telemetry?.actualOperatingState || 'unknown'} size="sm" />
            <ConnectionIndicator status={telemetry?.connectionStatus || 'unknown'} size="sm" />
            <ModeBadge mode={telemetry?.actualMode || 'UNKNOWN'} size="sm" />
            {isMockMode && (
              <Badge variant="info" className="gap-1 px-2 py-0.5 text-[11px]">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                <span>Chế độ mô phỏng</span>
              </Badge>
            )}
            <LastUpdated timestamp={telemetry?.timestamp} label="Telemetry cuối" />
          </div>
        }
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            leadingIcon={
              <RefreshCw className={isRefreshing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            }
          >
            {isRefreshing ? 'Đang làm mới' : 'Làm mới'}
          </Button>
        }
      />
    </div>
  );
}
