import { ArrowLeft, FlaskConical, Pencil, RefreshCw, Warehouse } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';
import {
  getGrowthStageLabel,
  getLivestockLabel,
} from '@/features/dashboard/utils/dashboardFormatters';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Header for BarnDetailPage with back navigation, metadata summary, connection/mode badges, and refresh.
 */
export function BarnDetailHeader({
  barn,
  gateway,
  lastValidTimestamp,
  isRefreshing = false,
  canManageBarns = false,
  onRefresh,
  onEditClick,
}) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;
  const growthLabel = getGrowthStageLabel(barn?.growthStage);

  const summaryParts = [
    barn?.code ? `Mã: ${barn.code}` : null,
    barn?.livestockType
      ? `${getLivestockLabel(barn.livestockType)}${growthLabel ? ` (${growthLabel})` : ''}`
      : null,
    typeof barn?.animalCount === 'number'
      ? `${formatNumber(barn.animalCount, { precision: 0 })} con`
      : null,
    typeof barn?.area === 'number' ? `${formatNumber(barn.area, { precision: 0 })} m²` : null,
  ].filter(Boolean);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={ROUTE_PATHS.BARNS} className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh sách chuồng</span>
          </Link>
        </Button>
      </div>

      <PageHeader
        icon={<Warehouse className="h-5 w-5" />}
        title={barn?.name || 'Chi tiết chuồng nuôi'}
        description={summaryParts.join(' · ')}
        secondaryActions={
          <div className="flex flex-wrap items-center gap-2">
            <ConnectionIndicator status={gateway?.connectionStatus || 'unknown'} size="sm" />
            <ModeBadge mode={barn?.operationMode || 'UNKNOWN'} size="sm" />
            {isMockMode && (
              <Badge variant="info" className="gap-1 px-2 py-0.5 text-[11px]">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                <span>Chế độ mô phỏng</span>
              </Badge>
            )}
            <LastUpdated timestamp={lastValidTimestamp} label="Dữ liệu hợp lệ cuối" />
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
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
            {canManageBarns && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onEditClick}
                leadingIcon={<Pencil className="h-4 w-4" />}
              >
                Chỉnh sửa
              </Button>
            )}
          </div>
        }
      />
    </div>
  );
}
