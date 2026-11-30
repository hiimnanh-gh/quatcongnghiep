import { ALERT_SEVERITY } from '@/constants/alertSeverity';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { sanitizeCsvCell } from '@/features/energy/utils/energyExport';

export const ALERT_CATEGORY_LABELS = Object.freeze({
  environment: 'Vi phạm ngưỡng môi trường',
  device_fault: 'Lỗi động cơ / Thiết bị',
  connectivity: 'Mất kết nối thiết bị / Gateway',
  stale_telemetry: 'Dữ liệu telemetry cũ',
  invalid_sensor: 'Dữ liệu cảm biến không hợp lệ',
  calibration: 'Cảnh báo hiệu chuẩn cảm biến',
  command_rejected: 'Lệnh bị từ chối',
  command_timeout: 'Lệnh quá thời gian chờ',
  automation: 'Tự động hóa / Xung đột',
  energy: 'Bất thường điện năng',
  system: 'Sự kiện hệ thống',
});

export const ALERT_SEVERITY_META = Object.freeze({
  [ALERT_SEVERITY.CRITICAL]: { label: 'Nghiêm trọng', variant: 'destructive', order: 3 },
  [ALERT_SEVERITY.WARNING]: { label: 'Cảnh báo', variant: 'warning', order: 2 },
  [ALERT_SEVERITY.INFO]: { label: 'Thông tin', variant: 'info', order: 1 },
});

export const ALERT_STATUS_META = Object.freeze({
  [ALERT_STATUS.ACTIVE]: { label: 'Chưa xác nhận', variant: 'destructive' },
  [ALERT_STATUS.ACKNOWLEDGED]: { label: 'Đã xác nhận', variant: 'warning' },
  [ALERT_STATUS.RESOLVED]: { label: 'Đã xử lý', variant: 'success' },
});

export function getAlertCategoryLabel(category) {
  return ALERT_CATEGORY_LABELS[category] || category || 'Khác';
}

export function getAlertSeverityMeta(severity) {
  return ALERT_SEVERITY_META[severity] || ALERT_SEVERITY_META[ALERT_SEVERITY.INFO];
}

export function getAlertStatusMeta(status) {
  return ALERT_STATUS_META[status] || ALERT_STATUS_META[ALERT_STATUS.ACTIVE];
}

/**
 * Build UTF-8 BOM CSV content for filtered alerts reusing sanitizeCsvCell.
 */
export function buildAlertsCsvContent({
  alerts = [],
  barns = [],
  dateRange = {},
  exportedAt = new Date().toISOString(),
  isSimulatedMode = true,
}) {
  const barnMap = new Map(barns.map((b) => [b.id, b.name]));
  const headers = [
    'Mã cảnh báo',
    'Mức độ',
    'Trạng thái',
    'Phân loại',
    'Tiêu đề',
    'Mô tả',
    'Chuồng nuôi',
    'Thiết bị / Cảm biến',
    'Thời điểm phát sinh',
    'Người xác nhận',
    'Thời điểm xác nhận',
    'Thời điểm xử lý',
    'Khoảng lọc ngày',
    'Múi giờ',
    'Thời điểm xuất',
    'Chế độ dữ liệu',
  ];

  const rangeLabel =
    dateRange.from || dateRange.to ? `${dateRange.from || '...'} - ${dateRange.to || '...'}` : 'Tất cả';

  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const a of alerts) {
    const row = [
      a.id,
      getAlertSeverityMeta(a.severity).label,
      getAlertStatusMeta(a.status).label,
      getAlertCategoryLabel(a.category),
      a.title,
      a.description,
      barnMap.get(a.barnId) || a.barnId,
      a.deviceId || '—',
      a.occurredAt,
      a.acknowledgedBy || '—',
      a.acknowledgedAt || '—',
      a.resolvedAt || '—',
      rangeLabel,
      'Asia/Ho_Chi_Minh',
      exportedAt,
      isSimulatedMode ? 'Dữ liệu mô phỏng' : 'Dữ liệu thực tế',
    ];
    lines.push(row.map(sanitizeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

