import { AlertTriangle, ArrowRight, Maximize2, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { BarnActionsMenu } from '@/features/barns/components/BarnActionsMenu';
import { BarnEnvironmentSummary } from '@/features/barns/components/BarnEnvironmentSummary';
import { BarnFanSummary } from '@/features/barns/components/BarnFanSummary';
import { BarnStatusIndicator } from '@/features/barns/components/BarnStatusIndicator';
import {
  getGrowthStageLabel,
  getLivestockLabel,
} from '@/features/dashboard/utils/dashboardFormatters';
import { cn } from '@/utils/cnUtility';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Responsive barn card displaying telemetry, operational health, and authorized actions.
 */
export function BarnCard({ item, canManageBarns = false, onEdit }) {
  const navigate = useNavigate();
  const {
    barn,
    connectionStatus,
    operationalHealth,
    fans,
    runningFanCount,
    totalFanCount,
    faultedFanCount,
    currentTemperature,
    currentHumidity,
    isTempStale,
    isHumStale,
    unresolvedAlertCount,
    lastUpdatedAt,
  } = item;

  const detailPath = `/barns/${barn.id}`;
  const growthLabel = getGrowthStageLabel(barn.growthStage);
  const isOffline = connectionStatus === CONNECTION_STATUS.OFFLINE;

  const handleCardClick = (event) => {
    if (event.target.closest('a, button, [data-card-action="true"]')) {
      return;
    }
    navigate(detailPath);
  };

  return (
    <Card
      aria-label={`Chuồng ${barn.name}`}
      onClick={handleCardClick}
      className={cn(
        'hover:border-brand-primary/50 transition-interactive cursor-pointer gap-4 p-5',
        isOffline && 'border-[var(--status-warning-border)]'
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-text-primary truncate text-base font-semibold">{barn.name}</h3>
            <span className="font-mono-tech text-text-muted text-xs">{barn.code}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="px-2 py-0.5 text-[11px]">
              {getLivestockLabel(barn.livestockType)}
              {growthLabel ? ` · ${growthLabel}` : ''}
            </Badge>
            <ModeBadge mode={barn.operationMode} size="sm" />
          </div>
        </div>

        <BarnActionsMenu
          barn={barn}
          canManageBarns={canManageBarns}
          onViewDetails={() => navigate(detailPath)}
          onEdit={onEdit}
        />
      </CardHeader>

      <CardContent className="space-y-3.5">
        <BarnStatusIndicator
          connectionStatus={connectionStatus}
          operationalHealth={operationalHealth}
          faultedFanCount={faultedFanCount}
        />

        <div className="text-text-secondary flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              <strong className="font-mono-tech text-text-primary">
                {formatNumber(barn.animalCount, { precision: 0 })}
              </strong>{' '}
              con
            </span>
          </span>
          {typeof barn.area === 'number' && (
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                <strong className="font-mono-tech text-text-primary">
                  {formatNumber(barn.area, { precision: 0 })}
                </strong>{' '}
                m²
              </span>
            </span>
          )}
        </div>

        <BarnEnvironmentSummary
          temperature={currentTemperature}
          humidity={currentHumidity}
          isTempStale={isTempStale}
          isHumStale={isHumStale}
        />

        <BarnFanSummary
          fans={fans}
          runningFanCount={runningFanCount}
          totalFanCount={totalFanCount}
        />
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {unresolvedAlertCount > 0 ? (
            <Badge variant="warning" className="gap-1 px-2 py-0.5 text-[11px]">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              <span>{unresolvedAlertCount} cảnh báo</span>
            </Badge>
          ) : (
            <LastUpdated timestamp={lastUpdatedAt} />
          )}
        </div>

        <Button asChild variant="ghost" size="sm">
          <Link to={detailPath} className="inline-flex items-center gap-1 text-xs">
            <span>Xem chi tiết</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
