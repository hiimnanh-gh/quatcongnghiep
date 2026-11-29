import { useCallback, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { envConfig } from '@/config/envConfig';
import { ALERT_SEVERITY } from '@/constants/alertSeverity';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { PERMISSIONS } from '@/constants/permissions';
import { AcknowledgeAlertDialog } from '@/features/alerts/components/AcknowledgeAlertDialog';
import { AlertFilters } from '@/features/alerts/components/AlertFilters';
import { AlertList } from '@/features/alerts/components/AlertList';
import { AlertSummaryCards } from '@/features/alerts/components/AlertSummaryCards';
import { AlertTable } from '@/features/alerts/components/AlertTable';
import { AlertTrendChart } from '@/features/alerts/components/AlertTrendChart';
import { AlertsHeader } from '@/features/alerts/components/AlertsHeader';
import { useAcknowledgeAlert } from '@/features/alerts/hooks/useAcknowledgeAlert';
import { useAlertFilters } from '@/features/alerts/hooks/useAlertFilters';
import { useAlerts } from '@/features/alerts/hooks/useAlerts';
import { buildAlertsCsvContent } from '@/features/alerts/utils/alertFormatters';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useToast } from '@/hooks/useToast';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Alerts and Incident Management page (/alerts).
 */
export function AlertsPage() {
  const queryClient = useQueryClient();
  const selectedFarmId = useFarmStore((s) => s.selectedFarmId);
  const currentUser = useAuthStore((s) => s.user);
  const { can } = usePermissions();
  const canAcknowledge = can(PERMISSIONS.ACKNOWLEDGE_ALERTS);
  const canExport = can(PERMISSIONS.EXPORT_REPORTS);
  const { success } = useToast();

  const filters = useAlertFilters();
  const alertsQuery = useAlerts();
  const barnsQuery = useBarns({ farmId: selectedFarmId || undefined });
  const { acknowledgeAlert, acknowledgeAlertsBulk, isPending } = useAcknowledgeAlert();

  const [selectedIds, setSelectedIds] = useState([]);
  const [ackTarget, setAckTarget] = useState(null); // { mode: 'single'|'bulk', alert?, alertIds? }

  const barns = useMemo(() => barnsQuery.data || [], [barnsQuery.data]);
  const barnIdsSet = useMemo(() => new Set(barns.map((b) => b.id)), [barns]);
  const rawAlerts = useMemo(
    () => (alertsQuery.data || []).filter((a) => barnIdsSet.size === 0 || barnIdsSet.has(a.barnId)),
    [alertsQuery.data, barnIdsSet]
  );

  const deviceOptions = useMemo(() => {
    const ids = Array.from(new Set(rawAlerts.map((a) => a.deviceId).filter(Boolean)));
    return ids.map((id) => ({ value: id, label: id }));
  }, [rawAlerts]);

  const filteredAlerts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const fromMs = filters.dateRange.from ? Date.parse(`${filters.dateRange.from}T00:00:00+07:00`) : null;
    const toMs = filters.dateRange.to ? Date.parse(`${filters.dateRange.to}T23:59:59+07:00`) : null;

    return rawAlerts
      .filter((a) => {
        if (filters.barnId && a.barnId !== filters.barnId) return false;
        if (filters.deviceId && a.deviceId !== filters.deviceId) return false;
        if (filters.severity && a.severity !== filters.severity) return false;
        if (filters.category && a.category !== filters.category) return false;
        if (filters.status && a.status !== filters.status) return false;
        if (q) {
          const hay = `${a.id} ${a.title} ${a.description} ${a.deviceId || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        const occMs = Date.parse(a.occurredAt);
        if (fromMs && !Number.isNaN(occMs) && occMs < fromMs) return false;
        if (toMs && !Number.isNaN(occMs) && occMs > toMs) return false;
        return true;
      })
      .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
  }, [rawAlerts, filters]);

  const summary = useMemo(() => {
    const unresolved = rawAlerts.filter((a) => a.status !== ALERT_STATUS.RESOLVED).length;
    const critical = rawAlerts.filter((a) => a.severity === ALERT_SEVERITY.CRITICAL).length;
    const warning = rawAlerts.filter((a) => a.severity === ALERT_SEVERITY.WARNING).length;
    const active = rawAlerts.filter((a) => a.status === ALERT_STATUS.ACTIVE).length;
    const acknowledged = rawAlerts.filter((a) => a.status === ALERT_STATUS.ACKNOWLEDGED).length;
    const resolved = rawAlerts.filter((a) => a.status === ALERT_STATUS.RESOLVED).length;
    return { unresolved, critical, warning, active, acknowledged, resolved };
  }, [rawAlerts]);

  const handleRefresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['alerts'] });
  }, [queryClient]);

  const handleExportCsv = () => {
    const csv = buildAlertsCsvContent({
      alerts: filteredAlerts,
      barns,
      dateRange: filters.dateRange,
      isSimulatedMode: envConfig.VITE_USE_MOCK_DATA,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agrivent-alerts-${filters.barnId || 'all'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    success('Đã xuất danh sách cảnh báo CSV (UTF-8).');
  };

  return (
    <div className="space-y-6">
      <AlertsHeader
        isRefreshing={alertsQuery.isFetching}
        onRefresh={handleRefresh}
        canExport={canExport}
        onExportCsv={handleExportCsv}
      />

      <AlertSummaryCards
        summary={summary}
        loading={alertsQuery.isLoading && !alertsQuery.data}
      />

      <AlertFilters barns={barns} deviceOptions={deviceOptions} filters={filters} />

      {filters.viewMode === 'table' ? (
        <AlertTable
          alerts={filteredAlerts}
          barns={barns}
          canAcknowledge={canAcknowledge}
          onAcknowledge={(alert) => setAckTarget({ mode: 'single', alert })}
          loading={alertsQuery.isLoading && !alertsQuery.data}
          isError={alertsQuery.isError}
          onRetry={alertsQuery.refetch}
        />
      ) : (
        <AlertList
          alerts={filteredAlerts}
          barns={barns}
          selectedIds={selectedIds}
          onToggleSelect={(id, checked) =>
            setSelectedIds((prev) =>
              checked ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
            )
          }
          onClearSelection={() => setSelectedIds([])}
          canAcknowledge={canAcknowledge}
          onAcknowledgeOne={(alert) => setAckTarget({ mode: 'single', alert })}
          onAcknowledgeBulk={(alertIds) => setAckTarget({ mode: 'bulk', alertIds })}
          loading={alertsQuery.isLoading && !alertsQuery.data}
          isError={alertsQuery.isError}
          onRetry={alertsQuery.refetch}
        />
      )}

      <AlertTrendChart
        alerts={filteredAlerts}
        barns={barns}
        loading={alertsQuery.isLoading && !alertsQuery.data}
      />

      <AcknowledgeAlertDialog
        open={Boolean(ackTarget)}
        onOpenChange={(open) => {
          if (!open) setAckTarget(null);
        }}
        targetLabel={
          ackTarget?.mode === 'bulk'
            ? `${ackTarget.alertIds?.length || 0} cảnh báo đã chọn`
            : `${ackTarget?.alert?.id || ''} — ${ackTarget?.alert?.title || ''}`
        }
        actorName={currentUser?.fullName}
        isPending={isPending}
        onConfirm={async (note) => {
          if (ackTarget?.mode === 'bulk') {
            await acknowledgeAlertsBulk({
              alertIds: ackTarget.alertIds || [],
              note,
              actorName: currentUser?.fullName,
            });
            setSelectedIds([]);
          } else if (ackTarget?.alert) {
            await acknowledgeAlert({
              alertId: ackTarget.alert.id,
              note,
              actorName: currentUser?.fullName,
            });
          }
          setAckTarget(null);
        }}
      />
    </div>
  );
}

export default AlertsPage;
