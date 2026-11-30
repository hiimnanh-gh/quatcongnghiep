import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { COMMAND_TYPE } from '@/constants/commandType';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useFanControlPolicy } from '@/features/fans/hooks/useFanControlPolicy';
import { useGroupFanCommand } from '@/features/fans/hooks/useGroupFanCommand';
import { evaluateGroupFanEligibility } from '@/features/fans/utils/fanControlPolicy';

const GROUP_OPERATION_LABELS = Object.freeze({
  [COMMAND_TYPE.GROUP_START]: 'Khởi động nhóm quạt',
  [COMMAND_TYPE.GROUP_STOP]: 'Dừng nhóm quạt',
  [COMMAND_TYPE.SET_SPEED]: 'Đặt tốc độ đồng loạt',
});

/**
 * Authorized group fan control dialog with per-device eligibility inspection and explicit confirmation.
 */
export function GroupControlDialog({
  open,
  onOpenChange,
  selectedItems = [],
  commands = [],
  barnRunningCountMap = new Map(),
}) {
  const { permissions } = usePermissions();
  const groupMutation = useGroupFanCommand();
  const { data: controlPolicy } = useFanControlPolicy();
  const [operation, setOperation] = useState(COMMAND_TYPE.GROUP_START);
  const [speedValue, setSpeedValue] = useState(70);
  const [lastResults, setLastResults] = useState(null);

  const evaluation = useMemo(
    () =>
      evaluateGroupFanEligibility({
        selectedItems,
        commandType: operation,
        requestedValue: operation === COMMAND_TYPE.SET_SPEED ? Number(speedValue) : null,
        commands,
        permissions,
        barnRunningCountMap,
        controlPolicy,
      }),
    [selectedItems, operation, speedValue, commands, permissions, barnRunningCountMap, controlPolicy]
  );

  const handleClose = (nextOpen) => {
    if (!nextOpen) {
      setLastResults(null);
      groupMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async () => {
    if (evaluation.eligible.length === 0) return;
    try {
      const response = await groupMutation.mutateAsync({
        fanIds: evaluation.eligible.map((item) => item.fan.id),
        commandType: operation,
        requestedValue:
          operation === COMMAND_TYPE.SET_SPEED
            ? Number(speedValue)
            : operation === COMMAND_TYPE.GROUP_START
              ? 70
              : 0,
      });
      setLastResults(response?.results || []);
    } catch {
      // Handled by useGroupFanCommand toast.
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Điều khiển nhóm quạt ({selectedItems.length} thiết bị)</DialogTitle>
          <DialogDescription>
            Hệ thống kiểm tra độc lập điều kiện an toàn và thông gió tối thiểu cho từng quạt trước
            khi gửi.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn thao tác nhóm">
            {Object.entries(GROUP_OPERATION_LABELS).map(([key, label]) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={operation === key ? 'default' : 'outline'}
                onClick={() => {
                  setLastResults(null);
                  setOperation(key);
                }}
              >
                {label}
              </Button>
            ))}
          </div>

          {operation === COMMAND_TYPE.SET_SPEED && (
            <div className="space-y-1.5">
              <Label htmlFor="group-speed-input">Tốc độ yêu cầu (%)</Label>
              <Input
                id="group-speed-input"
                type="number"
                min={20}
                max={100}
                value={speedValue}
                onChange={(e) => setSpeedValue(e.target.value)}
                className="font-mono-tech w-32"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="border-border-default bg-bg-muted/30 space-y-2 rounded-[var(--radius-md)] border p-3">
              <p className="text-xs font-semibold text-[var(--status-running-fg)]">
                Đủ điều kiện ({evaluation.eligible.length})
              </p>
              {evaluation.eligible.length === 0 ? (
                <p className="text-text-muted text-xs">Không có thiết bị đủ điều kiện.</p>
              ) : (
                <ul className="space-y-1 text-xs">
                  {evaluation.eligible.map((item) => (
                    <li key={item.fan.id} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-running-fg)]" />
                      <span className="font-mono-tech">{item.fan.code}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-border-default bg-bg-muted/30 space-y-2 rounded-[var(--radius-md)] border p-3">
              <p className="text-xs font-semibold text-[var(--status-warning-fg)]">
                Không đủ điều kiện ({evaluation.ineligible.length})
              </p>
              {evaluation.ineligible.length === 0 ? (
                <p className="text-text-muted text-xs">Tất cả thiết bị đều hợp lệ.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {evaluation.ineligible.map(({ item, reason }) => (
                    <li key={item.fan.id} className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-medium">
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--status-fault-fg)]" />
                        <span className="font-mono-tech">{item.fan.code}</span>
                      </div>
                      <p className="text-text-muted pl-5 text-[11px]">{reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {lastResults && (
            <div className="border-border-default bg-bg-muted/40 space-y-2 rounded-[var(--radius-md)] border p-3">
              <p className="text-xs font-semibold">Kết quả gửi lệnh từng thiết bị:</p>
              <ul className="space-y-1 text-xs">
                {lastResults.map((res) => (
                  <li key={res.fanId} className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech">{res.fanId}</span>
                    <Badge variant={res.accepted ? 'info' : 'destructive'} className="text-[11px]">
                      {res.accepted ? 'Đã tiếp nhận (chờ xác nhận)' : res.reason || 'Từ chối'}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => handleClose(false)}>
              Đóng
            </Button>
            <Button
              type="button"
              disabled={evaluation.eligible.length === 0 || groupMutation.isPending}
              loading={groupMutation.isPending}
              onClick={handleSubmit}
            >
              Xác nhận gửi ({evaluation.eligible.length} quạt)
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
