import { useMemo, useState } from 'react';
import { Sliders } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { COMMAND_TYPE } from '@/constants/commandType';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { CommandConfirmDialog } from '@/features/fans/components/control/CommandConfirmDialog';
import { CommandProgress } from '@/features/fans/components/control/CommandProgress';
import { ControlSafetyNotice } from '@/features/fans/components/control/ControlSafetyNotice';
import { FanModeControl } from '@/features/fans/components/control/FanModeControl';
import { FanPowerControl } from '@/features/fans/components/control/FanPowerControl';
import { FanSpeedControl } from '@/features/fans/components/control/FanSpeedControl';
import { useFanCommand } from '@/features/fans/hooks/useFanCommand';
import { useFanControlPolicy } from '@/features/fans/hooks/useFanControlPolicy';
import {
  evaluateFanControlEligibility,
  resolveDefaultStartSpeed,
} from '@/features/fans/utils/fanControlPolicy';

/**
 * Unified simulated IoT control panel reusing policy rules, confirmation dialog, and lifecycle tracker.
 */
export function FanControlPanel({
  fan,
  telemetry,
  commands = [],
  barnRunningCount = 0,
  compact = false,
}) {
  const { permissions } = usePermissions();
  const { sendCommand, isSubmitting, activeCommand } = useFanCommand();
  const { data: controlPolicy } = useFanControlPolicy();
  const [confirmRequest, setConfirmRequest] = useState(null);

  const eligibility = useMemo(
    () =>
      evaluateFanControlEligibility({
        fan,
        telemetry,
        commands,
        permissions,
        barnRunningCount,
        controlPolicy,
      }),
    [fan, telemetry, commands, permissions, barnRunningCount, controlPolicy]
  );

  const displayCommand = activeCommand || eligibility.pendingCommand;

  const openConfirm = ({
    commandType,
    requestedValue = null,
    title,
    description,
    variant = 'default',
  }) => {
    setConfirmRequest({ commandType, requestedValue, title, description, variant });
  };

  const handleConfirm = async () => {
    if (!confirmRequest || !fan) return;
    const payload = {
      fanId: fan.id,
      commandType: confirmRequest.commandType,
      requestedValue: confirmRequest.requestedValue,
    };
    setConfirmRequest(null);
    try {
      await sendCommand(payload);
    } catch {
      // Handled by useFanCommand toast.
    }
  };

  const safetyReason =
    eligibility.reasons.general ||
    eligibility.reasons.mode ||
    eligibility.reasons.start ||
    eligibility.reasons.stop ||
    '';

  return (
    <>
      <CardContainer
        title={compact ? `Điều khiển ${fan?.code}` : 'Bảng điều khiển thiết bị (Mô phỏng)'}
        description="Hiển thị tách biệt trạng thái thực tế và giá trị yêu cầu"
        icon={<Sliders className="h-4 w-4" />}
        actions={<StatusBadge status={telemetry?.actualOperatingState || 'unknown'} size="sm" />}
      >
        <div className="space-y-4">
          <ControlSafetyNotice reason={safetyReason} />

          {displayCommand && <CommandProgress command={displayCommand} />}

          <FanModeControl
            actualMode={telemetry?.actualMode}
            requestedMode={telemetry?.requestedMode}
            canSetMode={eligibility.canSetMode}
            disabledReason={eligibility.reasons.mode}
            isSubmitting={isSubmitting}
            onSelectMode={(mode) =>
              openConfirm({
                commandType: COMMAND_TYPE.SET_MODE,
                requestedValue: mode,
                title: `Chuyển chế độ ${fan.code} sang ${mode}?`,
                description:
                  'Lệnh chuyển chế độ sẽ được gửi đến bộ điều khiển mô phỏng và chờ xác nhận.',
              })
            }
          />

          <FanPowerControl
            canStart={eligibility.canStart}
            canStop={eligibility.canStop}
            startReason={eligibility.reasons.start}
            stopReason={eligibility.reasons.stop}
            isSubmitting={isSubmitting}
            onStartClick={() => {
              const startSpeed = resolveDefaultStartSpeed(fan);
              if (startSpeed === null) return;
              openConfirm({
                commandType: COMMAND_TYPE.START,
                requestedValue: startSpeed,
                title: `Khởi động ${fan.name} (${startSpeed}%)?`,
                description: 'Xác nhận gửi lệnh khởi động quạt đến bộ điều khiển mô phỏng.',
              });
            }}
            onStopClick={() =>
              openConfirm({
                commandType: COMMAND_TYPE.STOP,
                requestedValue: 0,
                title: `Dừng ${fan.name}?`,
                description:
                  'Xác nhận gửi lệnh dừng quạt. Hệ thống sẽ kiểm tra chính sách thông gió tối thiểu.',
                variant: 'destructive',
              })
            }
          />

          <FanSpeedControl
            supportsSpeedControl={Boolean(fan?.capabilities?.supportsSpeedControl)}
            minSpeed={fan?.capabilities?.minimumAllowedSpeed ?? 20}
            maxSpeed={fan?.capabilities?.maximumAllowedSpeed ?? 100}
            confirmedSpeed={telemetry?.actualSpeed}
            requestedSpeed={telemetry?.requestedSpeed}
            canSetSpeed={eligibility.canSetSpeed}
            disabledReason={eligibility.reasons.speed}
            isSubmitting={isSubmitting}
            onApplySpeed={(speed) =>
              openConfirm({
                commandType: COMMAND_TYPE.SET_SPEED,
                requestedValue: speed,
                title: `Đặt tốc độ ${fan.code} thành ${speed}%?`,
                description: 'Tốc độ thực tế chỉ cập nhật sau khi bộ điều khiển xác nhận.',
              })
            }
          />
        </div>
      </CardContainer>

      <CommandConfirmDialog
        open={Boolean(confirmRequest)}
        onOpenChange={(open) => {
          if (!open) setConfirmRequest(null);
        }}
        title={confirmRequest?.title || ''}
        description={confirmRequest?.description || ''}
        variant={confirmRequest?.variant || 'default'}
        isLoading={isSubmitting}
        onConfirm={handleConfirm}
      />
    </>
  );
}
