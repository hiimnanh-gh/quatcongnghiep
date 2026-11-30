import { useMemo } from 'react';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { ALERT_SEVERITY } from '@/constants/alertSeverity';

/**
 * Compact alert distribution chart by severity across barns.
 */
export function AlertTrendChart({ alerts = [], barns = [], loading = false }) {
  const data = useMemo(() => {
    return barns.map((barn) => {
      const barnAlerts = alerts.filter((a) => a.barnId === barn.id);
      return {
        label: barn.name,
        critical: barnAlerts.filter((a) => a.severity === ALERT_SEVERITY.CRITICAL).length,
        warning: barnAlerts.filter((a) => a.severity === ALERT_SEVERITY.WARNING).length,
        info: barnAlerts.filter((a) => a.severity === ALERT_SEVERITY.INFO).length,
      };
    });
  }, [alerts, barns]);

  return (
    <BarComparisonChart
      title="Phân bố cảnh báo theo chuồng & mức độ"
      description="Thống kê số lượng cảnh báo theo bộ lọc hiện tại"
      data={data}
      xKey="label"
      series={[
        { key: 'critical', label: 'Nghiêm trọng', color: 'var(--status-fault-fg)', unit: 'cảnh báo' },
        { key: 'warning', label: 'Cảnh báo', color: 'var(--status-warning-fg)', unit: 'cảnh báo' },
        { key: 'info', label: 'Thông tin', color: 'var(--status-starting-fg)', unit: 'cảnh báo' },
      ]}
      yUnit="cảnh báo"
      loading={loading}
      height={220}
    />
  );
}

