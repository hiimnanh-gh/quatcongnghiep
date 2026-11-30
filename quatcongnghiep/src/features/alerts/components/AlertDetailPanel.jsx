import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { CardContainer } from '@/components/data-display/CardContainer';
import { DescriptionList } from '@/components/data-display/DescriptionList';
import { AlertSeverityBadge } from '@/features/alerts/components/AlertSeverityBadge';
import { AlertStatusBadge } from '@/features/alerts/components/AlertStatusBadge';
import { getAlertCategoryLabel } from '@/features/alerts/utils/alertFormatters';
import { formatDateTime } from '@/utils/formatDateTime';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Detailed metadata panel for a single alert without fabricating fault causes or repair steps.
 */
export function AlertDetailPanel({ alert, barn }) {
  const isFan = alert?.deviceId?.startsWith('FAN-');
  const isSensor = alert?.deviceId?.startsWith('SEN-');

  const items = [
    { label: 'Mã cảnh báo', value: alert.id, technical: true },
    { label: 'Mức độ', value: <AlertSeverityBadge severity={alert.severity} /> },
    { label: 'Trạng thái vòng đời', value: <AlertStatusBadge status={alert.status} /> },
    { label: 'Phân loại', value: getAlertCategoryLabel(alert.category) },
    {
      label: 'Chuồng nuôi',
      value: (
        <Link to={`/barns/${alert.barnId}`} className="text-brand-primary font-medium hover:underline">
          {barn ? `${barn.name} (${barn.code})` : alert.barnId}
        </Link>
      ),
    },
    {
      label: 'Thiết bị / Cảm biến liên quan',
      value: alert.deviceId ? (
        isFan ? (
          <Link
            to={`/fans/${alert.deviceId}`}
            className="font-mono-tech text-brand-primary font-medium hover:underline"
          >
            {alert.deviceId}
          </Link>
        ) : isSensor ? (
          <Link
            to={`${ROUTE_PATHS.ENVIRONMENT}?barnId=${alert.barnId}`}
            className="font-mono-tech text-brand-primary font-medium hover:underline"
          >
            {alert.deviceId}
          </Link>
        ) : (
          <span className="font-mono-tech">{alert.deviceId}</span>
        )
      ) : (
        '—'
      ),
    },
    ...(alert.triggerValue !== null
      ? [
          {
            label: 'Giá trị kích hoạt',
            value: `${formatNumber(alert.triggerValue)} ${alert.unit || ''}`.trim(),
            technical: true,
          },
        ]
      : []),
    ...(alert.threshold !== null
      ? [
          {
            label: 'Ngưỡng cấu hình',
            value: `${formatNumber(alert.threshold)} ${alert.unit || ''}`.trim(),
            technical: true,
          },
        ]
      : []),
    ...(alert.measurementQuality
      ? [{ label: 'Chất lượng dữ liệu', value: alert.measurementQuality, technical: true }]
      : []),
    { label: 'Phát sinh lúc', value: formatDateTime(alert.occurredAt), technical: true },
    ...(alert.lastOccurredAt
      ? [{ label: 'Ghi nhận gần nhất', value: formatDateTime(alert.lastOccurredAt), technical: true }]
      : []),
    ...(alert.acknowledgedBy
      ? [{ label: 'Người xác nhận', value: alert.acknowledgedBy }]
      : []),
    ...(alert.acknowledgedAt
      ? [{ label: 'Thời điểm xác nhận', value: formatDateTime(alert.acknowledgedAt), technical: true }]
      : []),
    ...(alert.acknowledgementNote
      ? [{ label: 'Ghi chú xác nhận', value: alert.acknowledgementNote }]
      : []),
    ...(alert.resolvedAt
      ? [{ label: 'Thời điểm khôi phục', value: formatDateTime(alert.resolvedAt), technical: true }]
      : []),
  ];

  return (
    <CardContainer title="Thông tin chi tiết cảnh báo" description={alert.description}>
      <DescriptionList items={items} />
    </CardContainer>
  );
}

