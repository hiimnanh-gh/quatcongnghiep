import { COMMAND_STATUS } from '@/constants/commandStatus';
import { COMMAND_TYPE } from '@/constants/commandType';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { PERMISSIONS } from '@/constants/permissions';
import { generateFanHistory } from '@/mocks/generators/generateFanHistory';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { getSimulationEngine } from '@/mocks/simulation/simulationEngine';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { appendMockAuditLog, requireMockPermission } from '@/mocks/utils/mockAccessControl';
import { commandSchema } from '@/schemas/command.schema';
import { fanSchema } from '@/schemas/fan.schema';
import { fanTelemetrySchema } from '@/schemas/fanTelemetry.schema';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

const ACTIVE_COMMAND_STATUSES = new Set([
  COMMAND_STATUS.CREATED,
  COMMAND_STATUS.SUBMITTED,
  COMMAND_STATUS.PENDING,
  COMMAND_STATUS.ACCEPTED,
]);

/**
 * Explicit simulated minimum running fan requirements per barn.
 * Barns not listed here have no validated policy, so STOP/GROUP_STOP is blocked.
 */
export const SIMULATED_MIN_VENTILATION_POLICY = Object.freeze({
  'BARN-A': { minRunningFans: 1 },
  'BARN-B': { minRunningFans: 1 },
  'BARN-C': { minRunningFans: 1 },
});

function buildCommandId(repo) {
  const nextIndex = repo.commands.length + 1;
  return `CMD-${String(nextIndex).padStart(3, '0')}`;
}

function applyConfirmedTelemetry(repo, fan, telemetry, command) {
  const now = new Date().toISOString();
  const next = { ...telemetry, timestamp: now };

  if (
    command.commandType === COMMAND_TYPE.START ||
    command.commandType === COMMAND_TYPE.GROUP_START
  ) {
    const targetSpeed =
      typeof command.requestedValue === 'number'
        ? command.requestedValue
        : fan.capabilities?.supportsSpeedControl
          ? telemetry.requestedSpeed || 70
          : 100;
    next.actualOperatingState = DEVICE_STATUS.RUNNING;
    next.actualSpeed = targetSpeed;
    next.requestedSpeed = targetSpeed;
    next.rpm = fan.capabilities?.supportsRpmMeasurement
      ? Math.round((targetSpeed / 100) * 1450)
      : null;
    next.power = fan.capabilities?.supportsPowerMeasurement
      ? Number(((targetSpeed / 100) * (fan.ratedPower || 1.5)).toFixed(2))
      : null;
  } else if (
    command.commandType === COMMAND_TYPE.STOP ||
    command.commandType === COMMAND_TYPE.GROUP_STOP
  ) {
    next.actualOperatingState = DEVICE_STATUS.STOPPED;
    next.actualSpeed = 0;
    next.requestedSpeed = 0;
    next.rpm = fan.capabilities?.supportsRpmMeasurement ? 0 : null;
    next.power = fan.capabilities?.supportsPowerMeasurement ? 0 : null;
  } else if (command.commandType === COMMAND_TYPE.SET_SPEED) {
    const speed = Number(command.requestedValue);
    next.actualSpeed = speed;
    next.requestedSpeed = speed;
    next.actualOperatingState = speed > 0 ? DEVICE_STATUS.RUNNING : DEVICE_STATUS.STOPPED;
    next.rpm = fan.capabilities?.supportsRpmMeasurement ? Math.round((speed / 100) * 1450) : null;
    next.power = fan.capabilities?.supportsPowerMeasurement
      ? Number(((speed / 100) * (fan.ratedPower || 1.5)).toFixed(2))
      : null;
  } else if (command.commandType === COMMAND_TYPE.SET_MODE) {
    next.actualMode = command.requestedValue;
    next.requestedMode = command.requestedValue;
  }

  const idx = repo.fanTelemetry.findIndex((t) => t.fanId === fan.id);
  if (idx !== -1) {
    repo.fanTelemetry[idx] = validateResponse(
      fanTelemetrySchema,
      next,
      'fanMockService.applyConfirmedTelemetry'
    );
  }
}

function evaluateSimulatedControllerOutcome(repo, fan, telemetry, command) {
  if (!telemetry || telemetry.connectionStatus === CONNECTION_STATUS.OFFLINE) {
    return {
      finalStatus: COMMAND_STATUS.TIMEOUT,
      errorCode: 'ERR_GATEWAY_TIMEOUT',
      errorMessage: `Thiết bị ${fan.code} đang ngoại tuyến, không nhận được phản hồi xác nhận.`,
    };
  }
  if (telemetry.connectionStatus !== CONNECTION_STATUS.ONLINE) {
    return {
      finalStatus: COMMAND_STATUS.REJECTED,
      errorCode: 'ERR_STALE_TELEMETRY',
      errorMessage: `Dữ liệu trạng thái của ${fan.code} đã cũ hoặc chưa xác định.`,
    };
  }
  if (telemetry.actualOperatingState === DEVICE_STATUS.FAULT) {
    return {
      finalStatus: COMMAND_STATUS.REJECTED,
      errorCode: 'ERR_DEVICE_FAULT',
      errorMessage: `Thiết bị ${fan.code} đang gặp sự cố (${telemetry.faultCode || 'FAULT'}).`,
    };
  }
  if (telemetry.actualMode === OPERATION_MODE.LOCAL) {
    return {
      finalStatus: COMMAND_STATUS.REJECTED,
      errorCode: 'ERR_LOCAL_AUTHORITY',
      errorMessage: `Thiết bị ${fan.code} đang ở chế độ Tại chỗ (LOCAL), hệ thống từ xa không thể ghi đè.`,
    };
  }
  if (
    command.commandType !== COMMAND_TYPE.SET_MODE &&
    telemetry.actualMode === OPERATION_MODE.AUTO
  ) {
    return {
      finalStatus: COMMAND_STATUS.REJECTED,
      errorCode: 'ERR_AUTO_MODE',
      errorMessage: `Thiết bị ${fan.code} đang ở chế độ Tự động (AUTO). Vui lòng chuyển sang Điều khiển từ xa (REMOTE) trước.`,
    };
  }
  if (command.commandType === COMMAND_TYPE.SET_SPEED) {
    if (!fan.capabilities?.supportsSpeedControl) {
      return {
        finalStatus: COMMAND_STATUS.REJECTED,
        errorCode: 'ERR_UNSUPPORTED_CAPABILITY',
        errorMessage: `Quạt ${fan.code} chỉ hỗ trợ Bật/Tắt, không hỗ trợ điều chỉnh tốc độ.`,
      };
    }
    const speed = Number(command.requestedValue);
    const min = fan.capabilities.minimumAllowedSpeed ?? 0;
    const max = fan.capabilities.maximumAllowedSpeed ?? 100;
    if (!Number.isFinite(speed) || speed < min || speed > max) {
      return {
        finalStatus: COMMAND_STATUS.REJECTED,
        errorCode: 'ERR_INVALID_SPEED',
        errorMessage: `Tốc độ yêu cầu phải nằm trong khoảng ${min}% – ${max}%.`,
      };
    }
  }
  if (
    command.commandType === COMMAND_TYPE.SET_MODE &&
    command.requestedValue === OPERATION_MODE.LOCAL
  ) {
    return {
      finalStatus: COMMAND_STATUS.REJECTED,
      errorCode: 'ERR_UNSUPPORTED_MODE_TRANSITION',
      errorMessage: 'Không thể chuyển sang chế độ Tại chỗ (LOCAL) từ giao diện từ xa.',
    };
  }
  if (
    command.commandType === COMMAND_TYPE.STOP ||
    command.commandType === COMMAND_TYPE.GROUP_STOP
  ) {
    const policy = SIMULATED_MIN_VENTILATION_POLICY[fan.barnId];
    if (!policy) {
      return {
        finalStatus: COMMAND_STATUS.REJECTED,
        errorCode: 'ERR_POLICY_UNAVAILABLE',
        errorMessage: 'Không có cấu hình thông gió tối thiểu cho chuồng này.',
      };
    }
    const barnFanIds = new Set(repo.fans.filter((f) => f.barnId === fan.barnId).map((f) => f.id));
    const runningInBarn = repo.fanTelemetry.filter(
      (t) =>
        barnFanIds.has(t.fanId) &&
        t.connectionStatus === CONNECTION_STATUS.ONLINE &&
        t.actualOperatingState === DEVICE_STATUS.RUNNING
    ).length;
    const isThisFanRunning = telemetry.actualOperatingState === DEVICE_STATUS.RUNNING;
    if (isThisFanRunning && runningInBarn <= policy.minRunningFans) {
      return {
        finalStatus: COMMAND_STATUS.REJECTED,
        errorCode: 'ERR_MIN_VENTILATION',
        errorMessage: `Vi phạm ngưỡng thông gió tối thiểu (${policy.minRunningFans} quạt phải hoạt động).`,
      };
    }
  }

  return { finalStatus: COMMAND_STATUS.CONFIRMED, errorCode: null, errorMessage: null };
}

function evaluateWithSimulationScenarios(repo, fan, telemetry, command) {
  if (isScenarioActive(repo, SIMULATION_SCENARIO.COMMAND_REJECTED)) {
    return {
      finalStatus: COMMAND_STATUS.REJECTED,
      errorCode: 'ERR_SIMULATED_REJECTION',
      errorMessage: 'Kịch bản mô phỏng: Bộ điều khiển từ chối lệnh điều khiển.',
    };
  }
  if (isScenarioActive(repo, SIMULATION_SCENARIO.COMMAND_TIMEOUT)) {
    return {
      finalStatus: COMMAND_STATUS.TIMEOUT,
      errorCode: 'ERR_SIMULATED_TIMEOUT',
      errorMessage: 'Kịch bản mô phỏng: Quá thời gian chờ xác nhận từ bộ điều khiển.',
    };
  }
  return evaluateSimulatedControllerOutcome(repo, fan, telemetry, command);
}

function emitCommandEvent(resolved) {
  getSimulationEngine().emitExternalEvent({
    eventId: `EVT-CMD-${resolved.id}-${resolved.status}-${Date.now()}`,
    eventType: REALTIME_EVENT_TYPE.COMMAND_STATUS_CHANGED,
    entityId: resolved.id,
    timestamp: new Date().toISOString(),
    source: 'mock-controller',
    payload: resolved,
  });
}

function scheduleCommandLifecycle(repo, fan, commandId, { stepDelayMs = 150 } = {}) {
  const runAccept = () => {
    const cmdIndex = repo.commands.findIndex((c) => c.id === commandId);
    if (cmdIndex === -1) return;
    const current = repo.commands[cmdIndex];
    if (!ACTIVE_COMMAND_STATUSES.has(current.status)) return;

    repo.commands[cmdIndex] = validateResponse(
      commandSchema,
      {
        ...current,
        status: COMMAND_STATUS.ACCEPTED,
        acknowledgedAt: new Date().toISOString(),
      },
      'fanMockService.acceptCommand'
    );
  };

  const runResolve = () => {
    const cmdIndex = repo.commands.findIndex((c) => c.id === commandId);
    if (cmdIndex === -1) return;
    const current = repo.commands[cmdIndex];
    if (!ACTIVE_COMMAND_STATUSES.has(current.status)) return;

    const telemetry = repo.fanTelemetry.find((t) => t.fanId === fan.id);
    const outcome = evaluateWithSimulationScenarios(repo, fan, telemetry, current);
    const now = new Date().toISOString();

    const resolved = validateResponse(
      commandSchema,
      {
        ...current,
        status: outcome.finalStatus,
        acknowledgedAt: current.acknowledgedAt || now,
        confirmedAt: outcome.finalStatus === COMMAND_STATUS.CONFIRMED ? now : null,
        errorCode: outcome.errorCode,
        errorMessage: outcome.errorMessage,
      },
      'fanMockService.resolveCommand'
    );
    repo.commands[cmdIndex] = resolved;
    emitCommandEvent(resolved);

    if (outcome.finalStatus === COMMAND_STATUS.CONFIRMED && telemetry) {
      applyConfirmedTelemetry(repo, fan, telemetry, resolved);
      repo.auditLogs.unshift({
        id: `LOG-${String(repo.auditLogs.length + 1).padStart(3, '0')}`,
        actorId: resolved.requestedBy,
        actorName: 'Người vận hành (Mô phỏng)',
        action: resolved.commandType,
        targetType: 'fan',
        targetId: fan.id,
        summary: `Xác nhận lệnh ${resolved.commandType} cho ${fan.code}${resolved.requestedValue !== null ? ` (${resolved.requestedValue})` : ''}.`,
        timestamp: now,
      });
    }
  };

  if (stepDelayMs === 0) {
    runAccept();
    runResolve();
  } else {
    setTimeout(runAccept, stepDelayMs);
    setTimeout(runResolve, stepDelayMs * 2);
  }
}

export const fanMockService = {
  getControlPolicy(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return {
        minVentilationByBarn: { ...SIMULATED_MIN_VENTILATION_POLICY },
        freshness: {
          staleThresholdSeconds: repo.settings?.staleThresholdSeconds ?? 120,
        },
        source: 'mock-policy',
      };
    }, options);
  },

  getFans(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const search = (filters.search || '').trim().toLowerCase();
      const filtered = repo.fans.filter((fan) => {
        if (filters.barnId && fan.barnId !== filters.barnId) return false;
        if (
          search &&
          !fan.name.toLowerCase().includes(search) &&
          !fan.code.toLowerCase().includes(search)
        ) {
          return false;
        }
        return true;
      });
      return validateListResponse(fanSchema, filtered, 'fanMockService.getFans');
    }, options);
  },

  getFanById(fanId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.fans.find((item) => item.id === fanId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy quạt ${fanId}.`,
          status: 404,
        });
      }
      return validateResponse(fanSchema, found, 'fanMockService.getFanById');
    }, options);
  },

  getFanTelemetry(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      let list = repo.fanTelemetry;
      if (filters.fanId) {
        list = list.filter((item) => item.fanId === filters.fanId);
      }
      if (filters.barnId) {
        const barnFanIds = new Set(
          repo.fans.filter((f) => f.barnId === filters.barnId).map((f) => f.id)
        );
        list = list.filter((item) => barnFanIds.has(item.fanId));
      }
      return validateListResponse(fanTelemetrySchema, list, 'fanMockService.getFanTelemetry');
    }, options);
  },

  getFanHistory(fanId, range = '24h', options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const telemetry = repo.fanTelemetry.find((t) => t.fanId === fanId);
      return generateFanHistory({
        fanId,
        range,
        includeSimulatedGaps: Boolean(
          options.includeSimulatedGaps ||
            telemetry?.connectionStatus === CONNECTION_STATUS.OFFLINE ||
            isScenarioActive(repo, SIMULATION_SCENARIO.FAN_FAULT) ||
            isScenarioActive(repo, SIMULATION_SCENARIO.GATEWAY_DISCONNECTED)
        ),
      });
    }, options);
  },

  getFanCommands(fanId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const list = fanId ? repo.commands.filter((c) => c.deviceId === fanId) : repo.commands;
      return validateListResponse(commandSchema, list, 'fanMockService.getFanCommands');
    }, options);
  },

  getCommandStatus(commandId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.commands.find((c) => c.id === commandId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy lệnh ${commandId}.`,
          status: 404,
        });
      }
      return validateResponse(commandSchema, found, 'fanMockService.getCommandStatus');
    }, options);
  },

  sendFanCommand(
    { fanId, commandType, requestedValue = null, requestedBy = 'USR-002' },
    options = {}
  ) {
    return simulateMockRequest(() => {
      requireMockPermission(PERMISSIONS.CONTROL_FANS, options);
      const repo = getMockRepository();
      const fan = repo.fans.find((item) => item.id === fanId);
      if (!fan) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy quạt ${fanId}.`,
          status: 404,
        });
      }

      const hasActive = repo.commands.some(
        (cmd) => cmd.deviceId === fanId && ACTIVE_COMMAND_STATUSES.has(cmd.status)
      );
      if (hasActive) {
        throw new AppApiError({
          code: 'CONFLICT',
          message: `Quạt ${fan.code} đang có lệnh chờ phản hồi, không thể gửi trùng.`,
          status: 409,
        });
      }

      const telemetryIndex = repo.fanTelemetry.findIndex((t) => t.fanId === fanId);
      if (telemetryIndex !== -1) {
        const currentTel = repo.fanTelemetry[telemetryIndex];
        const staleThresholdSec = repo.settings?.staleThresholdSeconds ?? 120;
        const telMs = Date.parse(currentTel.timestamp);
        if (
          currentTel.connectionStatus === CONNECTION_STATUS.ONLINE &&
          (!currentTel.timestamp ||
            Number.isNaN(telMs) ||
            Date.now() - telMs > staleThresholdSec * 1000)
        ) {
          throw new AppApiError({
            code: 'STALE_TELEMETRY',
            message: 'Dữ liệu telemetry của quạt đã cũ (stale), không thể gửi lệnh điều khiển.',
            status: 400,
          });
        }
        const requestedUpdates = {};
        if (commandType === COMMAND_TYPE.SET_SPEED && typeof requestedValue === 'number') {
          requestedUpdates.requestedSpeed = requestedValue;
        } else if (commandType === COMMAND_TYPE.SET_MODE && typeof requestedValue === 'string') {
          requestedUpdates.requestedMode = requestedValue;
        } else if (commandType === COMMAND_TYPE.STOP || commandType === COMMAND_TYPE.GROUP_STOP) {
          requestedUpdates.requestedSpeed = 0;
        }
        repo.fanTelemetry[telemetryIndex] = { ...currentTel, ...requestedUpdates };
      }

      const created = validateResponse(
        commandSchema,
        {
          id: buildCommandId(repo),
          deviceId: fanId,
          commandType,
          requestedValue,
          status: COMMAND_STATUS.PENDING,
          requestedBy,
          requestedAt: new Date().toISOString(),
          acknowledgedAt: null,
          confirmedAt: null,
          errorCode: null,
          errorMessage: null,
        },
        'fanMockService.sendFanCommand'
      );

      repo.commands.unshift(created);
      scheduleCommandLifecycle(repo, fan, created.id, {
        stepDelayMs: options.stepDelayMs ?? 120,
      });

      return created;
    }, options);
  },

  sendGroupFanCommand(
    { fanIds = [], commandType, requestedValue = null, requestedBy = 'USR-002' },
    options = {}
  ) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const results = [];

      for (const fanId of fanIds) {
        const fan = repo.fans.find((f) => f.id === fanId);
        if (!fan) {
          results.push({
            fanId,
            accepted: false,
            command: null,
            reason: `Không tìm thấy thiết bị ${fanId}.`,
          });
          continue;
        }

        const hasActive = repo.commands.some(
          (cmd) => cmd.deviceId === fanId && ACTIVE_COMMAND_STATUSES.has(cmd.status)
        );
        if (hasActive) {
          results.push({
            fanId,
            accepted: false,
            command: null,
            reason: `Quạt ${fan.code} đang có lệnh chờ phản hồi.`,
          });
          continue;
        }

        const telemetry = repo.fanTelemetry.find((t) => t.fanId === fanId);
        const created = validateResponse(
          commandSchema,
          {
            id: buildCommandId(repo),
            deviceId: fanId,
            commandType,
            requestedValue,
            status: COMMAND_STATUS.PENDING,
            requestedBy,
            requestedAt: new Date().toISOString(),
            acknowledgedAt: null,
            confirmedAt: null,
            errorCode: null,
            errorMessage: null,
          },
          'fanMockService.sendGroupFanCommand'
        );

        const immediateCheck = evaluateSimulatedControllerOutcome(repo, fan, telemetry, created);
        if (immediateCheck.finalStatus !== COMMAND_STATUS.CONFIRMED) {
          const failedCmd = validateResponse(
            commandSchema,
            {
              ...created,
              status: immediateCheck.finalStatus,
              errorCode: immediateCheck.errorCode,
              errorMessage: immediateCheck.errorMessage,
            },
            'fanMockService.sendGroupFanCommand.rejected'
          );
          repo.commands.unshift(failedCmd);
          results.push({
            fanId,
            accepted: false,
            command: failedCmd,
            reason: immediateCheck.errorMessage,
          });
          continue;
        }

        repo.commands.unshift(created);
        scheduleCommandLifecycle(repo, fan, created.id, {
          stepDelayMs: options.stepDelayMs ?? 120,
        });
        results.push({
          fanId,
          accepted: true,
          command: created,
          reason: null,
        });
      }

      return { results };
    }, options);
  },

  updateFanMetadata(fanId, updates, options = {}) {
    return simulateMockRequest(() => {
      requireMockPermission(PERMISSIONS.MANAGE_DEVICES, options);
      const repo = getMockRepository();
      const index = repo.fans.findIndex((item) => item.id === fanId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy thiết bị ${fanId}.`,
          status: 404,
        });
      }

      const current = repo.fans[index];
      const updated = validateResponse(
        fanSchema,
        {
          ...current,
          name: updates.name !== undefined ? String(updates.name).trim() : current.name,
          code: updates.code !== undefined ? String(updates.code).trim() : current.code,
          barnId: updates.barnId !== undefined ? updates.barnId : current.barnId,
          manufacturer:
            updates.manufacturer !== undefined
              ? String(updates.manufacturer).trim()
              : current.manufacturer,
          model: updates.model !== undefined ? String(updates.model).trim() : current.model,
          ratedPower:
            updates.ratedPower !== undefined ? Number(updates.ratedPower) : current.ratedPower,
          ratedVoltage:
            updates.ratedVoltage !== undefined
              ? Number(updates.ratedVoltage)
              : current.ratedVoltage,
          description:
            updates.description !== undefined
              ? String(updates.description).trim()
              : current.description,
          location:
            updates.location !== undefined ? String(updates.location).trim() : current.location,
        },
        'fanMockService.updateFanMetadata'
      );

      repo.fans[index] = updated;

      appendMockAuditLog(
        repo,
        {
          action: 'UPDATE_DEVICE_METADATA',
          targetType: 'fan',
          targetId: updated.id,
          barnId: updated.barnId,
          summary: `Cập nhật thông tin thiết bị ${updated.name} (${updated.code}).`,
          beforeValue: `${current.name} (${current.barnId})`,
          afterValue: `${updated.name} (${updated.barnId})`,
        },
        options
      );

      return updated;
    }, options);
  },
};
