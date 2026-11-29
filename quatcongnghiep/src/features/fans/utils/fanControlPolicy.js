import { COMMAND_STATUS } from '@/constants/commandStatus';
import { COMMAND_TYPE } from '@/constants/commandType';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { PERMISSIONS } from '@/constants/permissions';
import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { SIMULATED_MIN_VENTILATION_POLICY } from '@/mocks/services/fanMockService';

export const ACTIVE_COMMAND_STATUSES = Object.freeze([
  COMMAND_STATUS.CREATED,
  COMMAND_STATUS.SUBMITTED,
  COMMAND_STATUS.PENDING,
  COMMAND_STATUS.ACCEPTED,
]);

/**
 * Evaluate single-fan control eligibility against permissions, connectivity, freshness,
 * mode authority, faults, capabilities, active commands, and minimum ventilation policy.
 */
export function evaluateFanControlEligibility({
  fan,
  telemetry,
  commands = [],
  permissions = [],
  barnRunningCount = 0,
}) {
  const pendingCommand =
    commands.find((cmd) => cmd.deviceId === fan?.id && ACTIVE_COMMAND_STATUSES.includes(cmd.status)) ||
    null;

  const hasControlPermission = hasPermission(permissions, PERMISSIONS.CONTROL_FANS);
  const isOnline = telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
  const isFaulted = telemetry?.actualOperatingState === DEVICE_STATUS.FAULT;
  const actualMode = telemetry?.actualMode || OPERATION_MODE.UNKNOWN;
  const isLocalMode = actualMode === OPERATION_MODE.LOCAL;
  const isAutoMode = actualMode === OPERATION_MODE.AUTO;
  const isRemoteMode = actualMode === OPERATION_MODE.REMOTE;

  let baseReason = '';
  if (!hasControlPermission) {
    baseReason = 'Tài khoản của bạn chỉ có quyền giám sát, không có quyền điều khiển quạt.';
  } else if (!telemetry || telemetry.connectionStatus === CONNECTION_STATUS.OFFLINE) {
    baseReason = 'Thiết bị đang ngoại tuyến, không thể gửi lệnh điều khiển.';
  } else if (!isOnline) {
    baseReason = 'Dữ liệu trạng thái thiết bị đã cũ hoặc chưa xác định.';
  } else if (isFaulted) {
    baseReason = `Thiết bị đang gặp sự cố (${telemetry.faultCode || 'FAULT'}), cần kiểm tra trước khi vận hành.`;
  } else if (pendingCommand) {
    baseReason = `Đang có lệnh ${pendingCommand.id} chờ phản hồi từ bộ điều khiển.`;
  }

  const canChangeMode = !baseReason && !isLocalMode;
  const modeReason =
    baseReason ||
    (isLocalMode
      ? 'Thiết bị đang ở chế độ Tại chỗ (LOCAL), giao diện web không thể ghi đè quyền điều khiển.'
      : '');

  const remoteControlReason =
    baseReason ||
    (isLocalMode
      ? 'Đang ở chế độ Tại chỗ (LOCAL), không cho phép điều khiển từ xa.'
      : !isRemoteMode
        ? isAutoMode
          ? 'Thiết bị đang ở chế độ Tự động (AUTO). Chuyển sang Điều khiển từ xa (REMOTE) để thao tác thủ công.'
          : 'Chế độ vận hành hiện tại chưa xác định.'
        : '');

  const isRunning = telemetry?.actualOperatingState === DEVICE_STATUS.RUNNING;
  const isStopped = telemetry?.actualOperatingState === DEVICE_STATUS.STOPPED;

  const minPolicy = fan?.barnId ? SIMULATED_MIN_VENTILATION_POLICY[fan.barnId] : null;
  let stopReason = remoteControlReason;
  if (!stopReason && !minPolicy) {
    stopReason = 'Chưa có cấu hình thông gió tối thiểu cho chuồng này, tạm khóa lệnh dừng.';
  } else if (!stopReason && isRunning && barnRunningCount <= minPolicy.minRunningFans) {
    stopReason = `Không thể dừng vì cần duy trì tối thiểu ${minPolicy.minRunningFans} quạt đang chạy trong chuồng.`;
  }

  const supportsSpeed = Boolean(fan?.capabilities?.supportsSpeedControl);
  const speedReason =
    remoteControlReason ||
    (!supportsSpeed ? 'Quạt này chỉ hỗ trợ Bật/Tắt (ON/OFF), không hỗ trợ điều chỉnh tốc độ.' : '');

  return {
    hasControlPermission,
    hasPendingCommand: Boolean(pendingCommand),
    pendingCommand,
    canStart: !remoteControlReason && !isRunning,
    canStop: !stopReason && !isStopped,
    canSetSpeed: !speedReason && supportsSpeed,
    canSetMode: canChangeMode,
    reasons: {
      general: baseReason,
      start: remoteControlReason || (isRunning ? 'Quạt đang hoạt động.' : ''),
      stop: stopReason || (isStopped ? 'Quạt đã dừng.' : ''),
      speed: speedReason,
      mode: modeReason,
    },
  };
}

/**
 * Evaluate group control eligibility independently for each selected fan and enforce
 * barn-level minimum ventilation policy for GROUP_STOP.
 */
export function evaluateGroupFanEligibility({
  selectedItems = [],
  commandType = COMMAND_TYPE.GROUP_START,
  requestedValue = null,
  commands = [],
  permissions = [],
  barnRunningCountMap = new Map(),
}) {
  const hasControlPermission = hasPermission(permissions, PERMISSIONS.CONTROL_FANS);
  const eligible = [];
  const ineligible = [];

  if (!hasControlPermission) {
    return {
      hasControlPermission: false,
      eligible: [],
      ineligible: selectedItems.map((item) => ({
        item,
        reason: 'Tài khoản không có quyền điều khiển thiết bị.',
      })),
    };
  }

  const plannedStopsByBarn = new Map();

  for (const item of selectedItems) {
    const { fan, telemetry } = item;
    const barnRunningCount = barnRunningCountMap.get(fan.barnId) || 0;
    const check = evaluateFanControlEligibility({
      fan,
      telemetry,
      commands,
      permissions,
      barnRunningCount,
    });

    if (commandType === COMMAND_TYPE.GROUP_START) {
      if (check.canStart) {
        eligible.push(item);
      } else {
        ineligible.push({ item, reason: check.reasons.start || check.reasons.general });
      }
    } else if (commandType === COMMAND_TYPE.SET_SPEED) {
      const min = fan.capabilities?.minimumAllowedSpeed ?? 0;
      const max = fan.capabilities?.maximumAllowedSpeed ?? 100;
      if (!check.canSetSpeed) {
        ineligible.push({ item, reason: check.reasons.speed });
      } else if (
        typeof requestedValue !== 'number' ||
        requestedValue < min ||
        requestedValue > max
      ) {
        ineligible.push({
          item,
          reason: `Tốc độ ${requestedValue}% nằm ngoài giới hạn (${min}%–${max}%) của quạt.`,
        });
      } else {
        eligible.push(item);
      }
    } else if (commandType === COMMAND_TYPE.GROUP_STOP) {
      const policy = SIMULATED_MIN_VENTILATION_POLICY[fan.barnId];
      if (!policy) {
        ineligible.push({
          item,
          reason: 'Không có cấu hình thông gió tối thiểu cho chuồng này.',
        });
        continue;
      }
      const alreadyPlanned = plannedStopsByBarn.get(fan.barnId) || 0;
      const remainingRunning = barnRunningCount - alreadyPlanned;

      if (check.reasons.general || (check.reasons.start === '' && false)) {
        // handled below
      }
      if (!check.canStop) {
        ineligible.push({ item, reason: check.reasons.stop });
      } else if (remainingRunning - 1 < policy.minRunningFans) {
        ineligible.push({
          item,
          reason: `Dừng thêm sẽ vi phạm mức thông gió tối thiểu (${policy.minRunningFans} quạt) của chuồng.`,
        });
      } else {
        plannedStopsByBarn.set(fan.barnId, alreadyPlanned + 1);
        eligible.push(item);
      }
    }
  }

  return { hasControlPermission, eligible, ineligible };
}
