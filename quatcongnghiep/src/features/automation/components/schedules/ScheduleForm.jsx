import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DAYS_OF_WEEK_VI,
  doesScheduleCrossMidnight,
  doSchedulesOverlap,
} from '@/features/automation/utils/scheduleEvaluator';

function ScheduleEditorForm({
  initialSchedule,
  barns,
  fans,
  stages,
  existingSchedules,
  timezone = 'Asia/Ho_Chi_Minh',
  isSubmitting,
  onSubmit,
  onCancel,
}) {
  const [draft, setDraft] = useState(() =>
    initialSchedule || {
      barnId: barns[0]?.id || 'BARN-A',
      name: '',
      enabled: true,
      scheduleType: 'weekly',
      startTime: '06:00',
      endTime: '18:00',
      daysOfWeek: [1, 2, 3, 4, 5],
      targetStageId: null,
      targetFanIds: fans.filter((f) => f.barnId === (barns[0]?.id || 'BARN-A')).slice(0, 1).map((f) => f.id),
      targetSpeed: 70,
      timezone,
    }
  );
  const [error, setError] = useState('');

  const barnFans = useMemo(() => fans.filter((f) => f.barnId === draft.barnId), [fans, draft.barnId]);
  const barnStages = useMemo(
    () => stages.filter((s) => s.barnId === draft.barnId),
    [stages, draft.barnId]
  );

  const crossesMidnight = doesScheduleCrossMidnight(draft.startTime, draft.endTime);

  const overlappingSchedules = useMemo(() => {
    return existingSchedules.filter(
      (s) =>
        s.id !== initialSchedule?.id &&
        s.enabled &&
        s.barnId === draft.barnId &&
        s.targetFanIds.some((id) => draft.targetFanIds.includes(id)) &&
        doSchedulesOverlap(draft, s)
    );
  }, [existingSchedules, initialSchedule?.id, draft]);

  const toggleDay = (dayVal, checked) => {
    setDraft((prev) => ({
      ...prev,
      daysOfWeek: checked
        ? Array.from(new Set([...prev.daysOfWeek, dayVal]))
        : prev.daysOfWeek.filter((d) => d !== dayVal),
    }));
  };

  const toggleFan = (fanId, checked) => {
    setDraft((prev) => ({
      ...prev,
      targetFanIds: checked
        ? [...prev.targetFanIds, fanId]
        : prev.targetFanIds.filter((id) => id !== fanId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Vui lòng nhập tên lịch vận hành.');
      return;
    }
    if (draft.daysOfWeek.length === 0) {
      setError('Vui lòng chọn ít nhất 1 ngày trong tuần.');
      return;
    }
    if (draft.targetFanIds.length === 0) {
      setError('Vui lòng chọn ít nhất 1 quạt mục tiêu.');
      return;
    }
    setError('');
    await onSubmit?.(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="sch-name" className="text-xs">
            Tên lịch vận hành
          </Label>
          <Input
            id="sch-name"
            value={draft.name}
            onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="sch-barn" className="text-xs">
            Chuồng nuôi
          </Label>
          <Select
            value={draft.barnId}
            onValueChange={(barnId) =>
              setDraft((p) => ({
                ...p,
                barnId,
                targetStageId: null,
                targetFanIds: fans.filter((f) => f.barnId === barnId).slice(0, 1).map((f) => f.id),
              }))
            }
          >
            <SelectTrigger id="sch-barn" className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {barns.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="sch-start" className="text-xs">
            Giờ bắt đầu ({timezone})
          </Label>
          <Input
            id="sch-start"
            type="time"
            value={draft.startTime}
            onChange={(e) => setDraft((p) => ({ ...p, startTime: e.target.value }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="sch-end" className="text-xs">
            Giờ kết thúc
          </Label>
          <Input
            id="sch-end"
            type="time"
            value={draft.endTime}
            onChange={(e) => setDraft((p) => ({ ...p, endTime: e.target.value }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="sch-stage" className="text-xs">
            Cấp độ thông gió yêu cầu
          </Label>
          <Select
            value={draft.targetStageId || 'none'}
            onValueChange={(val) =>
              setDraft((p) => ({ ...p, targetStageId: val === 'none' ? null : val }))
            }
          >
            <SelectTrigger id="sch-stage" className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Không chọn cấp độ</SelectItem>
              {barnStages.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="sch-speed" className="text-xs">
            Tốc độ yêu cầu (%)
          </Label>
          <Input
            id="sch-speed"
            type="number"
            min={0}
            max={100}
            value={draft.targetSpeed}
            onChange={(e) => setDraft((p) => ({ ...p, targetSpeed: Number(e.target.value) }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>
      </div>

      {crossesMidnight && (
        <p className="text-brand-primary text-xs">
          Lưu ý: Lịch này chạy xuyên qua nửa đêm (từ {draft.startTime} hôm trước đến {draft.endTime}{' '}
          hôm sau).
        </p>
      )}

      <div className="space-y-1.5">
        <p className="text-text-secondary text-xs font-medium">Các ngày lặp lại trong tuần</p>
        <div className="flex flex-wrap gap-2">
          {DAYS_OF_WEEK_VI.map((day) => (
            <label
              key={day.value}
              className="border-border-default flex items-center gap-1.5 rounded-[var(--radius-md)] border px-2.5 py-1.5 text-xs"
            >
              <Checkbox
                checked={draft.daysOfWeek.includes(day.value)}
                onCheckedChange={(val) => toggleDay(day.value, Boolean(val))}
              />
              <span>{day.short}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-text-secondary text-xs font-medium">Quạt áp dụng</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {barnFans.map((fan) => (
            <label
              key={fan.id}
              className="border-border-default flex items-center gap-2 rounded-[var(--radius-md)] border px-2.5 py-2 text-xs"
            >
              <Checkbox
                checked={draft.targetFanIds.includes(fan.id)}
                onCheckedChange={(val) => toggleFan(fan.id, Boolean(val))}
              />
              <span className="truncate font-medium">
                {fan.name} ({fan.code})
              </span>
            </label>
          ))}
        </div>
      </div>

      {overlappingSchedules.length > 0 && (
        <p className="text-[var(--status-warning-fg)] text-xs">
          Cảnh báo: Trùng khung giờ với lịch &quot;{overlappingSchedules[0].name}&quot; trên cùng
          nhóm quạt.
        </p>
      )}

      {error && <p className="text-[var(--status-fault-fg)] text-xs font-medium">{error}</p>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" size="sm" isLoading={isSubmitting}>
          Lưu lịch vận hành
        </Button>
      </div>
    </form>
  );
}

/**
 * Dialog for creating or editing a simulated schedule.
 */
export function ScheduleForm({
  open,
  onOpenChange,
  initialSchedule,
  barns,
  fans,
  stages,
  existingSchedules,
  timezone,
  isSubmitting,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {initialSchedule ? 'Chỉnh sửa lịch vận hành' : 'Tạo lịch vận hành (Mô phỏng)'}
          </DialogTitle>
          <DialogDescription>
            Lịch trình phụ thuộc quyền bộ điều khiển (AUTO/REMOTE) và chính sách an toàn.
          </DialogDescription>
        </DialogHeader>
        <ScheduleEditorForm
          key={initialSchedule?.id || 'new-schedule'}
          initialSchedule={initialSchedule}
          barns={barns}
          fans={fans}
          stages={stages}
          existingSchedules={existingSchedules}
          timezone={timezone}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
