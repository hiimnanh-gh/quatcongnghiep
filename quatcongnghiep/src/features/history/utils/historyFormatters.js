import { COMMAND_STATUS } from '@/constants/commandStatus';
import { COMMAND_TYPE } from '@/constants/commandType';
import { sanitizeCsvCell } from '@/features/energy/utils/energyExport';

export const COMMAND_STATUS_META = Object.freeze({
  [COMMAND_STATUS.CREATED]: { label: 'Đã tạo', variant: 'neutral' },
  [COMMAND_STATUS.SUBMITTED]: { label: 'Đã gửi', variant: 'info' },
  [COMMAND_STATUS.PENDING]: { label: 'Đang chờ xử lý', variant: 'warning' },
  [COMMAND_STATUS.ACCEPTED]: { label: 'Đã tiếp nhận (chưa xác nhận)', variant: 'info' },
  [COMMAND_STATUS.CONFIRMED]: { label: 'Đã xác nhận thực thi', variant: 'success' },
  [COMMAND_STATUS.REJECTED]: { label: 'Bị từ chối', variant: 'destructive' },
  [COMMAND_STATUS.TIMEOUT]: { label: 'Quá hạn (kết quả không chắc chắn)', variant: 'warning' },
  [COMMAND_STATUS.FAILED]: { label: 'Thất bại', variant: 'destructive' },
});

export const COMMAND_TYPE_LABELS = Object.freeze({
  [COMMAND_TYPE.START]: 'Khởi động quạt',
  [COMMAND_TYPE.STOP]: 'Dừng quạt',
  [COMMAND_TYPE.SET_SPEED]: 'Đặt tốc độ (%)',
  [COMMAND_TYPE.SET_MODE]: 'Chuyển chế độ',
  [COMMAND_TYPE.GROUP_START]: 'Khởi động nhóm',
  [COMMAND_TYPE.GROUP_STOP]: 'Dừng nhóm',
});

export const AUDIT_ACTION_LABELS = Object.freeze({
  LOGIN: 'Đăng nhập',
  LOGOUT: 'Đăng xuất',
  SET_SPEED: 'Đặt tốc độ quạt',
  START_FAN: 'Khởi động quạt',
  STOP_FAN: 'Dừng quạt',
  SET_MODE: 'Chuyển chế độ',
  ACKNOWLEDGE_ALERT: 'Xác nhận cảnh báo',
  UPDATE_AUTOMATION_RULE: 'Cập nhật quy tắc tự động',
  UPDATE_BARN: 'Cập nhật thông tin chuồng',
  UPDATE_SETTINGS: 'Cập nhật cài đặt',
});

export function getCommandStatusMeta(status) {
  return COMMAND_STATUS_META[status] || { label: status || 'Không xác định', variant: 'neutral' };
}

export function getCommandTypeLabel(commandType) {
  return COMMAND_TYPE_LABELS[commandType] || commandType || '—';
}

export function getAuditActionLabel(action) {
  return AUDIT_ACTION_LABELS[action] || action || 'Thao tác';
}

/**
 * Build UTF-8 BOM CSV for unified history records reusing sanitizeCsvCell.
 * Never exports passwords, tokens, or sensitive credentials.
 */
export function buildHistoryCsvContent({
  events = [],
  dateRange = {},
  exportedAt = new Date().toISOString(),
  isSimulatedMode = true,
}) {
  const headers = [
    'Mã sự kiện',
    'Loại sự kiện',
    'Chuồng nuôi',
    'Thiết bị / Đối tượng',
    'Tác nhân',
    'Mô tả',
    'Trạng thái / Kết quả',
    'Giá trị trước',
    'Giá trị sau',
    'Thời gian',
    'Khoảng lọc ngày',
    'Múi giờ',
    'Thời điểm xuất',
    'Chế độ dữ liệu',
  ];

  const rangeLabel =
    dateRange.from || dateRange.to ? `${dateRange.from || '...'} - ${dateRange.to || '...'}` : 'Tất cả';

  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const ev of events) {
    const row = [
      ev.id,
      ev.eventTypeLabel,
      ev.barnName || ev.barnId || '—',
      ev.targetId || '—',
      ev.actorName || 'Hệ thống',
      ev.summary,
      ev.statusLabel,
      ev.beforeValue || '—',
      ev.afterValue || '—',
      ev.timestamp,
      rangeLabel,
      'Asia/Ho_Chi_Minh',
      exportedAt,
      isSimulatedMode ? 'Dữ liệu mô phỏng' : 'Dữ liệu thực tế',
    ];
    lines.push(row.map(sanitizeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

