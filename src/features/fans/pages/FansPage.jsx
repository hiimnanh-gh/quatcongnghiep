import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CardSkeleton } from '@/components/feedback/CardSkeleton';
import { StaleDataBanner } from '@/components/feedback/StaleDataBanner';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { COMMAND_TYPE } from '@/constants/commandType';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useBarns } from '@/features/barns/hooks/useBarns';
import {
  getLatestValidTimestamp,
  hasStaleOrOfflineDevices,
} from '@/features/dashboard/utils/dashboardSelectors';
import { CommandConfirmDialog } from '@/features/fans/components/control/CommandConfirmDialog';
import { GroupControlDialog } from '@/features/fans/components/control/GroupControlDialog';
import { FanFilters } from '@/features/fans/components/list/FanFilters';
import { FanGrid } from '@/features/fans/components/list/FanGrid';
import { FanSelectionToolbar } from '@/features/fans/components/list/FanSelectionToolbar';
import { FansHeader } from '@/features/fans/components/list/FansHeader';
import { FanSummaryCards } from '@/features/fans/components/list/FanSummaryCards';
import { FanTable } from '@/features/fans/components/list/FanTable';
import { useFanCommand } from '@/features/fans/hooks/useFanCommand';
import { useFanFilters } from '@/features/fans/hooks/useFanFilters';
import { useFans } from '@/features/fans/hooks/useFans';
import { useFanTelemetry } from '@/features/fans/hooks/useFanTelemetry';
import { fanService } from '@/features/fans/services/fanService';
import {
  buildFanManagementItems,
  calculateFanSummaryMetrics,
  filterAndSortFanItems,
} from '@/features/fans/utils/fanSelectors';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Fan Management page composing summary metrics, filters, grid/table views,
 * individual quick controls, and authorized group control.
 */
export function FansPage() {
  const queryClient = useQueryClient();
  const selectedFarmId = useFarmStore((state) => state.selectedFarmId);
  const { can, permissions } = usePermissions();
  const canControl = can(PERMISSIONS.CONTROL_FANS);

  const { filters, setFilter, clearFilters, activeFilterCount, viewMode, setViewMode } =
    useFanFilters();

  const barnsQuery = useBarns({ farmId: selectedFarmId || undefined });
  const fansQuery = useFans();
  const telemetryQuery = useFanTelemetry();
  const commandsQuery = useQuery({
    queryKey: queryKeys.fans.commands('all'),
    queryFn: ({ signal }) => fanService.getFanCommands(undefined, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const { sendCommand, isSubmitting } = useFanCommand();

  const [selectedFanIds, setSelectedFanIds] = useState([]);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [quickConfirm, setQuickConfirm] = useState(null);

  const barns = useMemo(() => barnsQuery.data || [], [barnsQuery.data]);
  const allFans = useMemo(() => fansQuery.data || [], [fansQuery.data]);
  const allTelemetry = useMemo(() => telemetryQuery.data || [], [telemetryQuery.data]);
  const allCommands = useMemo(() => commandsQuery.data || [], [commandsQuery.data]);

  const {
    allItems,
    filteredItems,
    summary,
    barnRunningCountMap,
    lastValidTimestamp,
    hasStaleData,
  } = useMemo(() => {
    const farmBarnIds = new Set(barns.map((b) => b.id));
    const scopedFans =
      farmBarnIds.size > 0 ? allFans.filter((f) => farmBarnIds.has(f.barnId)) : allFans;
    const scopedFanIds = new Set(scopedFans.map((f) => f.id));
    const scopedTelemetry = allTelemetry.filter((t) => scopedFanIds.has(t.fanId));

    const built = buildFanManagementItems({
      fans: scopedFans,
      fanTelemetry: scopedTelemetry,
      barns,
      commands: allCommands,
    });

    const runningByBarn = new Map();
    for (const item of built) {
      if (item.isConfirmedRunning) {
        runningByBarn.set(item.fan.barnId, (runningByBarn.get(item.fan.barnId) || 0) + 1);
      }
    }

    return {
      allItems: built,
      filteredItems: filterAndSortFanItems(built, filters),
      summary: calculateFanSummaryMetrics(built, allCommands),
      barnRunningCountMap: runningByBarn,
      lastValidTimestamp: getLatestValidTimestamp({ fanTelemetry: scopedTelemetry }),
      hasStaleData: hasStaleOrOfflineDevices({ fanTelemetry: scopedTelemetry }),
    };
  }, [barns, allFans, allTelemetry, allCommands, filters]);

  const selectedItems = useMemo(() => {
    const selectedSet = new Set(selectedFanIds);
    return allItems.filter((item) => selectedSet.has(item.fan.id));
  }, [allItems, selectedFanIds]);

  const toggleSelectFan = useCallback((fanId) => {
    setSelectedFanIds((prev) =>
      prev.includes(fanId) ? prev.filter((id) => id !== fanId) : [...prev, fanId]
    );
  }, []);

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['fans', 'barns', 'history'].includes(q.queryKey?.[0]),
    });
  }, [queryClient]);

  const handleConfirmQuick = async () => {
    if (!quickConfirm) return;
    const payload = {
      fanId: quickConfirm.item.fan.id,
      commandType: quickConfirm.commandType,
      requestedValue: quickConfirm.requestedValue,
    };
    setQuickConfirm(null);
    try {
      await sendCommand(payload);
    } catch {
      // Handled by useFanCommand toast.
    }
  };

  const isInitialLoading =
    (fansQuery.isLoading && !fansQuery.data) || (telemetryQuery.isLoading && !telemetryQuery.data);

  if (isInitialLoading) {
    return (
      <div className="space-y-6">
        <FansHeader
          lastValidTimestamp={lastValidTimestamp}
          isRefreshing={fansQuery.isFetching}
          onRefresh={refetchAll}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CardSkeleton key={idx} lines={2} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FansHeader
        lastValidTimestamp={lastValidTimestamp}
        isRefreshing={fansQuery.isFetching || telemetryQuery.isFetching}
        onRefresh={refetchAll}
      />

      <FanSummaryCards summary={summary} loading={isInitialLoading} />

      {hasStaleData && (
        <StaleDataBanner
          lastValidAt={lastValidTimestamp}
          message="Một số quạt đang ngoại tuyến hoặc dữ liệu trạng thái đã cũ. Các thao tác điều khiển bị khóa cho thiết bị chưa xác nhận."
          onRefresh={refetchAll}
        />
      )}

      <FanFilters
        filters={filters}
        barns={barns}
        activeFilterCount={activeFilterCount}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <FanSelectionToolbar
        selectedCount={selectedItems.length}
        canControl={canControl}
        onOpenGroupControl={() => setGroupDialogOpen(true)}
        onClearSelection={() => setSelectedFanIds([])}
      />

      {viewMode === 'table' ? (
        <FanTable
          items={filteredItems}
          loading={isInitialLoading}
          isError={fansQuery.isError}
          error={fansQuery.error}
          hasActiveFilters={activeFilterCount > 0}
          canControl={canControl}
          selectedFanIds={selectedFanIds}
          commands={allCommands}
          permissions={permissions}
          barnRunningCountMap={barnRunningCountMap}
          onRetry={refetchAll}
          onClearFilters={clearFilters}
          onToggleSelect={toggleSelectFan}
          onQuickStart={(item) =>
            setQuickConfirm({
              item,
              commandType: COMMAND_TYPE.START,
              requestedValue: item.fan.capabilities?.supportsSpeedControl ? 70 : 100,
              title: `Khởi động ${item.fan.name}?`,
              description: 'Lệnh khởi động sẽ được gửi đến bộ điều khiển mô phỏng.',
            })
          }
          onQuickStop={(item) =>
            setQuickConfirm({
              item,
              commandType: COMMAND_TYPE.STOP,
              requestedValue: 0,
              title: `Dừng ${item.fan.name}?`,
              description:
                'Hệ thống sẽ kiểm tra chính sách thông gió tối thiểu trước khi xác nhận.',
              variant: 'destructive',
            })
          }
        />
      ) : (
        <FanGrid
          items={filteredItems}
          selectedFanIds={selectedFanIds}
          commands={allCommands}
          permissions={permissions}
          barnRunningCountMap={barnRunningCountMap}
          canControl={canControl}
          hasActiveFilters={activeFilterCount > 0}
          isError={fansQuery.isError}
          onRetry={refetchAll}
          onClearFilters={clearFilters}
          onToggleSelect={toggleSelectFan}
          onQuickStart={(item) =>
            setQuickConfirm({
              item,
              commandType: COMMAND_TYPE.START,
              requestedValue: item.fan.capabilities?.supportsSpeedControl ? 70 : 100,
              title: `Khởi động ${item.fan.name}?`,
              description: 'Lệnh khởi động sẽ được gửi đến bộ điều khiển mô phỏng.',
            })
          }
          onQuickStop={(item) =>
            setQuickConfirm({
              item,
              commandType: COMMAND_TYPE.STOP,
              requestedValue: 0,
              title: `Dừng ${item.fan.name}?`,
              description:
                'Hệ thống sẽ kiểm tra chính sách thông gió tối thiểu trước khi xác nhận.',
              variant: 'destructive',
            })
          }
        />
      )}

      <GroupControlDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
        selectedItems={selectedItems}
        commands={allCommands}
        barnRunningCountMap={barnRunningCountMap}
      />

      <CommandConfirmDialog
        open={Boolean(quickConfirm)}
        onOpenChange={(open) => {
          if (!open) setQuickConfirm(null);
        }}
        title={quickConfirm?.title || ''}
        description={quickConfirm?.description || ''}
        variant={quickConfirm?.variant || 'default'}
        isLoading={isSubmitting}
        onConfirm={handleConfirmQuick}
      />
    </div>
  );
}

export default FansPage;
