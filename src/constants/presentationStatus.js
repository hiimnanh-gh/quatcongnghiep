/**
 * Centralized UI presentation mappings for device, connection, and mode statuses.
 * Note: These are UI presentation mappings only, not backend domain contracts.
 */

export const PRESENTATION_STATUS_CONFIG = Object.freeze({
  running: {
    id: 'running',
    label: 'Đang hoạt động',
    badgeVariant: 'success',
    colorToken: '--status-running',
    iconName: 'check',
  },
  stopped: {
    id: 'stopped',
    label: 'Đã dừng',
    badgeVariant: 'neutral',
    colorToken: '--status-stopped',
    iconName: 'powerOff',
  },
  starting: {
    id: 'starting',
    label: 'Đang khởi động',
    badgeVariant: 'info',
    colorToken: '--status-starting',
    iconName: 'activity',
  },
  stopping: {
    id: 'stopping',
    label: 'Đang chuyển sang trạng thái dừng',
    badgeVariant: 'warning',
    colorToken: '--status-stopping',
    iconName: 'clock',
  },
  fault: {
    id: 'fault',
    label: 'Gặp sự cố',
    badgeVariant: 'destructive',
    colorToken: '--status-fault',
    iconName: 'xCircle',
  },
  offline: {
    id: 'offline',
    label: 'Ngoại tuyến',
    badgeVariant: 'neutral',
    colorToken: '--status-offline',
    iconName: 'wifiOff',
  },
  unknown: {
    id: 'unknown',
    label: 'Không xác định',
    badgeVariant: 'neutral',
    colorToken: '--status-unknown',
    iconName: 'help',
  },
  pending: {
    id: 'pending',
    label: 'Đang chờ phản hồi',
    badgeVariant: 'info',
    colorToken: '--status-pending',
    iconName: 'clock',
  },
  warning: {
    id: 'warning',
    label: 'Cảnh báo',
    badgeVariant: 'warning',
    colorToken: '--status-warning',
    iconName: 'alertTriangle',
  },
  critical: {
    id: 'critical',
    label: 'Nghiêm trọng',
    badgeVariant: 'destructive',
    colorToken: '--status-fault',
    iconName: 'alertOctagon',
  },
  stale: {
    id: 'stale',
    label: 'Dữ liệu đã cũ',
    badgeVariant: 'warning',
    colorToken: '--status-warning',
    iconName: 'clock',
  },
  online: {
    id: 'online',
    label: 'Trực tuyến',
    badgeVariant: 'success',
    colorToken: '--status-running',
    iconName: 'wifi',
  },
  reconnecting: {
    id: 'reconnecting',
    label: 'Đang kết nối lại',
    badgeVariant: 'info',
    colorToken: '--status-starting',
    iconName: 'refresh',
  },
});

export const CONNECTION_STATUS_CONFIG = Object.freeze({
  connected: {
    id: 'connected',
    label: 'Đã kết nối',
    colorToken: '--status-running',
    fgToken: '--status-running-fg',
    iconName: 'wifi',
  },
  disconnected: {
    id: 'disconnected',
    label: 'Mất kết nối',
    colorToken: '--status-fault',
    fgToken: '--status-fault-fg',
    iconName: 'wifiOff',
  },
  connecting: {
    id: 'connecting',
    label: 'Đang kết nối',
    colorToken: '--status-starting',
    fgToken: '--status-starting-fg',
    iconName: 'loader',
  },
  reconnecting: {
    id: 'reconnecting',
    label: 'Đang kết nối lại',
    colorToken: '--status-warning',
    fgToken: '--status-warning-fg',
    iconName: 'refresh',
  },
  stale: {
    id: 'stale',
    label: 'Dữ liệu đã cũ',
    colorToken: '--status-warning',
    fgToken: '--status-warning-fg',
    iconName: 'clock',
  },
  unknown: {
    id: 'unknown',
    label: 'Chưa xác định',
    colorToken: '--status-unknown',
    fgToken: '--status-unknown-fg',
    iconName: 'help',
  },
});

export const OPERATING_MODE_CONFIG = Object.freeze({
  AUTO: {
    id: 'AUTO',
    label: 'Tự động',
    description: 'Thiết bị tự điều chỉnh theo ngưỡng cảm biến và lịch trình đã cấu hình.',
    badgeVariant: 'info',
  },
  REMOTE: {
    id: 'REMOTE',
    label: 'Điều khiển từ xa',
    description: 'Thiết bị nhận lệnh trực tiếp từ hệ thống điều khiển trung tâm.',
    badgeVariant: 'default',
  },
  LOCAL: {
    id: 'LOCAL',
    label: 'Điều khiển tại chỗ',
    description: 'Thiết bị đang được vận hành trực tiếp tại tủ điện chuồng trại.',
    badgeVariant: 'warning',
  },
  UNKNOWN: {
    id: 'UNKNOWN',
    label: 'Chưa xác định',
    description: 'Chưa nhận được thông tin chế độ vận hành hiện tại.',
    badgeVariant: 'neutral',
  },
});
