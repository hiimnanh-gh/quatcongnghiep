import { COMMAND_STATUS } from '@/constants/commandStatus';
import { COMMAND_TYPE } from '@/constants/commandType';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { PERMISSIONS } from '@/constants/permissions';
import { hasPermission } from '@/features/auth/utils/permissionUtils';

export const ACTIVE_COMMAND_STATUSES = Object.freeze([
  COMMAND_STATUS.CREATED,
  COMMAND_STATUS.SUBMITTED,
  COMMAND_STATUS.PENDING,
  COMMAND_STATUS.ACCEPTED,
]);

/**
 * Resolve validated device-specific default start speed.
 * Returns null when required variable-speed configuration is missing or invalid.
 * @param {object|null|undefined} fan
 * @returns {number|null}
 */
export function resolveDefaultStartSpeed(fan) {
  const caps = fan?.capabilities;
  if (!caps) return null;

  if (!caps.supportsSpeedControl) {
    return 100;
  }

  const min = caps.minimumAllowedSpeed;
  const max = caps.maximumAllowedSpeed;
  if (
    typeof min !== 'number' ||
    typeof max !== 'number' ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min > max
  ) {
    return null;
  }

  if (typeof caps.defaultStartSpeed === 'number' && Number.isFinite(caps.defaultStartSpeed)) {
    if (caps.defaultStartSpeed >= min && caps.defaultStartSpeed <= max) {
      return caps.defaultStartSpeed;
    }
    return null;
  }

  return min > 0 ? min : null;
}

/**
 * Validate telemetry timestamp freshness against a validated freshness policy.
 */
export function validateTelemetryFreshness(telemetry, freshnessPolicy, nowMs = Date.now()) {
  const thresholdSec = freshnessPolicy?.staleThresholdSeconds;
  if (typeof thresholdSec !== 'number' || !Number.isFinite(thresholdSec) || thresholdSec <= 0) {
    return {
      isFresh: false,
      reason: 'Chưa có chính sách kiểm tra độ tươi dữ liệu hợp lệ, tạm khóa điều khiển.',
    };
  }

  if (!telemetry?.timestamp) {
    return {
      isFresh: false,
      reason: 'Thiếu dấu thời gian telemetry của thiết bị, tạm khóa điều khiển.',
    };
  }

  const parsedMs = Date.parse(telemetry.timestamp);
  if (Number.isNaN(parsedMs)) {
    return {
      isFresh: false,
      reason: 'Dấu thời gian telemetry không hợp lệ, tạm khóa điều khiển.',
    };
  }

  if (nowMs - parsedMs > thresholdSec * 1000) {
    return {
      isFresh: false,
      reason: 'Dữ liệu telemetry của quạt đã cũ (stale), không thể gửi lệnh điều khiển.',
    };
  }

  return { isFresh: true, reason: '' };
}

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
  controlPolicy = null,
  nowMs = Date.now(),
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

  const freshnessCheck = validateTelemetryFreshness(
    telemetry,
    controlPolicy?.freshness,
    nowMs
  );

  let baseReason = '';
  if (!hasControlPermission) {
    baseReason = 'Tài khoản của bạn chỉ có quyền giám sát, không có quyền điều khiển quạt.';
  } else if (!telemetry || telemetry.connectionStatus === CONNECTION_STATUS.OFFLINE) {
    baseReason = 'Thiết bị đang ngoại tuyến, không thể gửi lệnh điều khiển.';
  } else if (!isOnline) {
    baseReason = 'Dữ liệu trạng thái thiết bị đã cũ hoặc chưa xác định.';
  } else if (!freshnessCheck.isFresh) {
    baseReason = freshnessCheck.reason;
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

  const minPolicy =
    fan?.barnId && controlPolicy?.minVentilationByBarn
      ? controlPolicy.minVentilationByBarn[fan.barnId]
      : null;

  let stopReason = remoteControlReason;
  if (!stopReason && !minPolicy) {
    stopReason = 'Chưa có cấu hình thông gió tối thiểu cho chuồng này, tạm khóa lệnh dừng.';
  } else if (!stopReason && isRunning && barnRunningCount <= minPolicy.minRunningFans) {
    stopReason = `Không thể dừng vì cần duy trì tối thiểu ${minPolicy.minRunningFans} quạt đang chạy trong chuồng.`;
  }

  const defaultStartSpeed = resolveDefaultStartSpeed(fan);
  const startSpeedReason =
    !remoteControlReason && defaultStartSpeed === null
      ? 'Thiếu cấu hình tốc độ khởi động mặc định hợp lệ cho quạt biến tần.'
      : '';

  const supportsSpeed = Boolean(fan?.capabilities?.supportsSpeedControl);
  const speedReason =
    remoteControlReason ||
    (!supportsSpeed ? 'Quạt này chỉ hỗ trợ Bật/Tắt (ON/OFF), không hỗ trợ điều chỉnh tốc độ.' : '');

  const startReason =
    remoteControlReason ||
    startSpeedReason ||
    (isRunning ? 'Quạt đang hoạt động.' : '');

  return {
    hasControlPermission,
    hasPendingCommand: Boolean(pendingCommand),
    pendingCommand,
    defaultStartSpeed,
    isFresh: freshnessCheck.isFresh,
    canStart: !remoteControlReason && !startSpeedReason && !isRunning,
    canStop: !stopReason && !isStopped,
    canSetSpeed: !speedReason && supportsSpeed,
    canSetMode: canChangeMode,
    reasons: {
      general: baseReason,
      start: startReason,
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
  controlPolicy = null,
  nowMs = Date.now(),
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
      controlPolicy,
      nowMs,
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
      const policy = controlPolicy?.minVentilationByBarn?.[fan.barnId];
      if (!policy) {
        ineligible.push({
          item,
          reason: 'Không có cấu hình thông gió tối thiểu cho chuồng này.',
        });
        continue;
      }
      const alreadyPlanned = plannedStopsByBarn.get(fan.barnId) || 0;
      const remainingRunning = barnRunningCount - alreadyPlanned;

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
