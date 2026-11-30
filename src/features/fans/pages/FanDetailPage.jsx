import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { ErrorState } from '@/components/feedback/ErrorState';
import { StaleDataBanner } from '@/components/feedback/StaleDataBanner';
import { Button } from '@/components/ui/button';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { useBarnDetail } from '@/features/barns/hooks/useBarnDetail';
import { FanDetailHeader } from '@/features/fans/components/detail/FanDetailHeader';
import { FanDetailMetrics } from '@/features/fans/components/detail/FanDetailMetrics';
import { FanDetailTabs } from '@/features/fans/components/detail/FanDetailTabs';
import { FAN_DETAIL_TABS } from '@/features/fans/constants/fanDetailTabs';
import { useFanDetail } from '@/features/fans/hooks/useFanDetail';
import { useFanTelemetry } from '@/features/fans/hooks/useFanTelemetry';
import { fanService } from '@/features/fans/services/fanService';

const VALID_TABS = new Set(FAN_DETAIL_TABS.map((t) => t.value));

/**
 * Fan Detail page displaying live telemetry, SVG visualization, simulated control panel,
 * historical telemetry, command lifecycle history, and technical specifications.
 */
export function FanDetailPage() {
  const { fanId } = useParams();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') || 'control';
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : 'control';
  const [timeRange, setTimeRange] = useState('24h');

  const fanQuery = useFanDetail(fanId);
  const fan = fanQuery.data || null;

  const barnQuery = useBarnDetail(fan?.barnId, { enabled: Boolean(fan?.barnId) });

  const telemetryQuery = useFanTelemetry({ fanId });
  const telemetry = telemetryQuery.data?.[0] || null;

  const barnTelemetryQuery = useFanTelemetry(
    { barnId: fan?.barnId },
    { enabled: Boolean(fan?.barnId) }
  );

  const commandsQuery = useQuery({
    queryKey: queryKeys.fans.commands(fanId),
    queryFn: ({ signal }) => fanService.getFanCommands(fanId, { signal }),
    enabled: Boolean(fanId),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const historyQuery = useQuery({
    queryKey: queryKeys.fans.history(fanId, timeRange),
    queryFn: ({ signal }) => fanService.getFanHistory(fanId, timeRange, { signal }),
    enabled: Boolean(fanId) && (activeTab === 'history' || activeTab === 'specs'),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const barnRunningCount = useMemo(() => {
    return (barnTelemetryQuery.data || []).filter(
      (t) =>
        t.connectionStatus === CONNECTION_STATUS.ONLINE &&
        t.actualOperatingState === DEVICE_STATUS.RUNNING
    ).length;
  }, [barnTelemetryQuery.data]);

  const handleTabChange = (nextTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextTab === 'control') {
          next.delete('tab');
        } else {
          next.set('tab', nextTab);
        }
        return next;
      },
      { replace: true }
    );
  };

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['fans', 'barns', 'history'].includes(q.queryKey?.[0]),
    });
  }, [queryClient]);

  if (fanQuery.isLoading && !fan) {
    return (
      <div className="space-y-6">
        <CardSkeleton lines={3} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CardSkeleton key={idx} lines={2} />
          ))}
        </div>
      </div>
    );
  }

  if (fanQuery.isError || !fan) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to={ROUTE_PATHS.FANS} className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại danh sách quạt</span>
          </Link>
        </Button>

        <ErrorState
          title="Không tìm thấy thông tin quạt"
          description={fanQuery.error?.message || `Không tìm thấy thiết bị "${fanId || ''}".`}
          onRetry={fanQuery.refetch}
        />
      </div>
    );
  }

  const isStaleOrOffline = !telemetry || telemetry.connectionStatus !== CONNECTION_STATUS.ONLINE;

  return (
    <div className="space-y-6">
      <FanDetailHeader
        fan={fan}
        barn={barnQuery.data || null}
        telemetry={telemetry}
        isRefreshing={fanQuery.isFetching || telemetryQuery.isFetching}
        onRefresh={refetchAll}
      />

      {isStaleOrOffline && (
        <StaleDataBanner
          lastValidAt={telemetry?.timestamp}
          message="Thiết bị đang ngoại tuyến hoặc dữ liệu telemetry đã cũ. Các lệnh điều khiển từ xa tạm thời bị vô hiệu hóa."
          onRefresh={refetchAll}
        />
      )}

      <FanDetailMetrics
        fan={fan}
        telemetry={telemetry}
        loading={telemetryQuery.isLoading && !telemetry}
      />

      <FanDetailTabs
        activeTab={activeTab}
        onTabChange={handleTabChange}
        fan={fan}
        barn={barnQuery.data || null}
        telemetry={telemetry}
        commands={commandsQuery.data || []}
        commandsLoading={commandsQuery.isLoading && !commandsQuery.data}
        commandsError={commandsQuery.isError}
        onRetryCommands={commandsQuery.refetch}
        history={historyQuery.data || []}
        historyLoading={historyQuery.isLoading && !historyQuery.data}
        historyError={historyQuery.isError}
        onRetryHistory={historyQuery.refetch}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        barnRunningCount={barnRunningCount}
      />
    </div>
  );
}

export default FanDetailPage;
