import { useCallback, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useFans } from '@/features/fans/hooks/useFans';
import { HistoryDetailPanel } from '@/features/history/components/HistoryDetailPanel';
import { HistoryExportDialog } from '@/features/history/components/HistoryExportDialog';
import { HistoryFilters } from '@/features/history/components/HistoryFilters';
import { HistoryHeader } from '@/features/history/components/HistoryHeader';
import { HistorySummaryCards } from '@/features/history/components/HistorySummaryCards';
import { HistoryTabs } from '@/features/history/components/HistoryTabs';
import { useAuditLogs } from '@/features/history/hooks/useAuditLogs';
import { useAutomationHistory } from '@/features/history/hooks/useAutomationHistory';
import { useCommandHistory } from '@/features/history/hooks/useCommandHistory';
import { useHistoryFilters } from '@/features/history/hooks/useHistoryFilters';
import {
  getAuditActionLabel,
  getCommandStatusMeta,
  getCommandTypeLabel,
} from '@/features/history/utils/historyFormatters';
import { useFarmStore } from '@/stores/farmStore';

const UNCERTAIN_COMMAND_STATUSES = new Set([
  COMMAND_STATUS.SUBMITTED,
  COMMAND_STATUS.PENDING,
  COMMAND_STATUS.ACCEPTED,
  COMMAND_STATUS.TIMEOUT,
]);

const FAILED_COMMAND_STATUSES = new Set([COMMAND_STATUS.FAILED, COMMAND_STATUS.REJECTED]);

/**
 * Operation History and System Audit Logs page (/history).
 */
export function HistoryPage() {
  const queryClient = useQueryClient();
  const selectedFarmId = useFarmStore((s) => s.selectedFarmId);
  const { can } = usePermissions();
  const canExport = can(PERMISSIONS.EXPORT_REPORTS);

  const filters = useHistoryFilters();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);

  const barnsQuery = useBarns({ farmId: selectedFarmId || undefined });
  const fansQuery = useFans();
  const auditQuery = useAuditLogs({ pageSize: 100 });
  const commandsQuery = useCommandHistory({ pageSize: 100 });
  const automationQuery = useAutomationHistory();

  const barns = useMemo(() => barnsQuery.data || [], [barnsQuery.data]);
  const fans = useMemo(() => fansQuery.data || [], [fansQuery.data]);
  const barnMap = useMemo(() => new Map(barns.map((b) => [b.id, b.name])), [barns]);
  const fanBarnMap = useMemo(() => new Map(fans.map((f) => [f.id, f.barnId])), [fans]);

  const rawAuditLogs = useMemo(() => auditQuery.data?.items || [], [auditQuery.data]);
  const rawCommands = useMemo(() => commandsQuery.data?.items || [], [commandsQuery.data]);
  const rawExecutions = useMemo(() => automationQuery.data || [], [automationQuery.data]);

  const userMap = useMemo(() => {
    const map = new Map();
    for (const log of rawAuditLogs) {
      if (log.actorId && log.actorName) map.set(log.actorId, log.actorName);
    }
    return map;
  }, [rawAuditLogs]);

  const deviceOptions = useMemo(() => {
    const ids = Array.from(
      new Set([
        ...rawCommands.map((c) => c.deviceId),
        ...rawAuditLogs.map((l) => l.targetId),
      ].filter(Boolean))
    );
    return ids.map((id) => ({ value: id, label: id }));
  }, [rawCommands, rawAuditLogs]);

  const actorOptions = useMemo(
    () => Array.from(userMap.entries()).map(([value, label]) => ({ value, label })),
    [userMap]
  );

  const fromMs = filters.dateRange.from
    ? Date.parse(`${filters.dateRange.from}T00:00:00+07:00`)
    : null;
  const toMs = filters.dateRange.to
    ? Date.parse(`${filters.dateRange.to}T23:59:59+07:00`)
    : null;
  const searchLower = filters.search.trim().toLowerCase();

  const matchesCommon = useCallback(
    ({ timestamp, barnId, targetId, actorId, text }) => {
      if (filters.barnId && barnId !== filters.barnId) return false;
      if (filters.deviceId && targetId !== filters.deviceId) return false;
      if (filters.actorId && actorId !== filters.actorId) return false;
      if (searchLower && !text.toLowerCase().includes(searchLower)) return false;
      const ms = Date.parse(timestamp);
      if (fromMs && !Number.isNaN(ms) && ms < fromMs) return false;
      if (toMs && !Number.isNaN(ms) && ms > toMs) return false;
      return true;
    },
    [filters.barnId, filters.deviceId, filters.actorId, searchLower, fromMs, toMs]
  );

  const filteredCommands = useMemo(() => {
    if (filters.eventType && filters.eventType !== 'command') return [];
    return rawCommands.filter((cmd) => {
      if (filters.commandStatus && cmd.status !== filters.commandStatus) return false;
      const cmdBarnId = fanBarnMap.get(cmd.deviceId) || '';
      return matchesCommon({
        timestamp: cmd.requestedAt,
        barnId: cmdBarnId,
        targetId: cmd.deviceId,
        actorId: cmd.requestedBy,
        text: `${cmd.id} ${cmd.deviceId} ${getCommandTypeLabel(cmd.commandType)} ${cmd.errorMessage || ''}`,
      });
    });
  }, [rawCommands, filters.eventType, filters.commandStatus, fanBarnMap, matchesCommon]);

  const filteredExecutions = useMemo(() => {
    if (filters.eventType && filters.eventType !== 'automation') return [];
    if (filters.commandStatus) return [];
    return rawExecutions.filter((exe) =>
      matchesCommon({
        timestamp: exe.executedAt,
        barnId: exe.barnId,
        targetId: exe.ruleId,
        actorId: '',
        text: `${exe.id} ${exe.ruleId} ${exe.ruleName} ${exe.triggerSummary} ${exe.proposedAction}`,
      })
    );
  }, [rawExecutions, filters.eventType, filters.commandStatus, matchesCommon]);

  const filteredAuditLogs = useMemo(() => {
    if (filters.eventType && filters.eventType !== 'audit') return [];
    if (filters.commandStatus) return [];
    return rawAuditLogs.filter((log) =>
      matchesCommon({
        timestamp: log.timestamp,
        barnId: log.barnId || '',
        targetId: log.targetId,
        actorId: log.actorId,
        text: `${log.id} ${log.actorName} ${log.targetId} ${log.summary} ${getAuditActionLabel(log.action)}`,
      })
    );
  }, [rawAuditLogs, filters.eventType, filters.commandStatus, matchesCommon]);

  const unifiedEvents = useMemo(() => {
    const cmdEvents = filteredCommands.map((cmd) => {
      const meta = getCommandStatusMeta(cmd.status);
      const barnId = fanBarnMap.get(cmd.deviceId) || '';
      return {
        kind: 'command',
        id: cmd.id,
        eventTypeLabel: 'Lệnh điều khiển',
        barnId,
        barnName: barnMap.get(barnId) || barnId,
        targetId: cmd.deviceId,
        actorName: userMap.get(cmd.requestedBy) || cmd.requestedBy,
        summary: `${getCommandTypeLabel(cmd.commandType)} cho ${cmd.deviceId}${cmd.requestedValue !== null && cmd.requestedValue !== undefined ? ` (${cmd.requestedValue})` : ''}`,
        statusLabel: meta.label,
        statusVariant: meta.variant,
        errorMessage: cmd.errorMessage,
        timestamp: cmd.requestedAt,
      };
    });

    const autoEvents = filteredExecutions.map((exe) => ({
      kind: 'automation',
      id: exe.id,
      eventTypeLabel: 'Tự động hóa (Mô phỏng)',
      barnId: exe.barnId,
      barnName: barnMap.get(exe.barnId) || exe.barnId,
      targetId: exe.ruleId,
      actorName: 'Bộ quy tắc mô phỏng',
      summary: `${exe.ruleName}: ${exe.proposedAction}`,
      statusLabel: exe.status,
      statusVariant: exe.status === 'blocked' ? 'destructive' : 'info',
      errorMessage: exe.blockReason,
      timestamp: exe.executedAt,
    }));

    const auditEvents = filteredAuditLogs.map((log) => ({
      kind: 'audit',
      id: log.id,
      eventTypeLabel: 'Nhật ký hệ thống',
      barnId: log.barnId || '',
      barnName: barnMap.get(log.barnId) || log.barnId || 'Hệ thống',
      targetId: log.targetId,
      actorName: log.actorName,
      summary: log.summary,
      statusLabel: log.result === 'failed' ? 'Thất bại' : 'Thành công',
      statusVariant: log.result === 'failed' ? 'destructive' : 'success',
      beforeValue: log.beforeValue,
      afterValue: log.afterValue,
      timestamp: log.timestamp,
    }));

    return [...cmdEvents, ...autoEvents, ...auditEvents].sort(
      (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)
    );
  }, [filteredCommands, filteredExecutions, filteredAuditLogs, fanBarnMap, barnMap, userMap]);

  const summary = useMemo(
    () => ({
      totalEvents: unifiedEvents.length,
      confirmedCommands: filteredCommands.filter((c) => c.status === COMMAND_STATUS.CONFIRMED).length,
      failedCommands: filteredCommands.filter((c) => FAILED_COMMAND_STATUSES.has(c.status)).length,
      uncertainCommands: filteredCommands.filter((c) => UNCERTAIN_COMMAND_STATUSES.has(c.status))
        .length,
    }),
    [unifiedEvents.length, filteredCommands]
  );

  const handleRefresh = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (q) => ['history', 'automation'].includes(q.queryKey?.[0]),
    });
  }, [queryClient]);

  const loading =
    (auditQuery.isLoading && !auditQuery.data) ||
    (commandsQuery.isLoading && !commandsQuery.data);

  return (
    <div className="space-y-6">
      <HistoryHeader
        isRefreshing={auditQuery.isFetching || commandsQuery.isFetching || automationQuery.isFetching}
        onRefresh={handleRefresh}
        canExport={canExport}
        onExportClick={() => setExportOpen(true)}
      />

      <HistorySummaryCards summary={summary} loading={loading} />

      <HistoryFilters
        barns={barns}
        deviceOptions={deviceOptions}
        actorOptions={actorOptions}
        filters={filters}
      />

      <HistoryTabs
        activeTab={filters.activeTab}
        onTabChange={filters.setActiveTab}
        unifiedEvents={unifiedEvents}
        commands={filteredCommands}
        executions={filteredExecutions}
        auditLogs={filteredAuditLogs}
        barns={barns}
        userMap={userMap}
        loading={loading}
        commandsError={commandsQuery.isError}
        auditError={auditQuery.isError}
        automationError={automationQuery.isError}
        onRetryCommands={commandsQuery.refetch}
        onRetryAudit={auditQuery.refetch}
        onRetryAutomation={automationQuery.refetch}
        onSelectEvent={setSelectedEvent}
        onSelectCommand={(cmd) => {
          const found = unifiedEvents.find((e) => e.kind === 'command' && e.id === cmd.id);
          if (found) setSelectedEvent(found);
        }}
        onSelectAudit={(log) => {
          const found = unifiedEvents.find((e) => e.kind === 'audit' && e.id === log.id);
          if (found) setSelectedEvent(found);
        }}
      />

      <HistoryDetailPanel
        event={selectedEvent}
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
      />

      <HistoryExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        events={unifiedEvents}
        dateRange={filters.dateRange}
      />
    </div>
  );
}

export default HistoryPage;
