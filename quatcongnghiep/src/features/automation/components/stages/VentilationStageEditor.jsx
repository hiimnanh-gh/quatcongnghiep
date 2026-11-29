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
import { validateVentilationStage } from '@/features/automation/utils/ventilationStageSelector';

function StageEditorForm({ initialStage, barns, fans, isSubmitting, onSubmit, onCancel }) {
  const [draft, setDraft] = useState(() =>
    initialStage || {
      barnId: barns[0]?.id || 'BARN-A',
      stageNumber: 1,
      name: '',
      description: '',
      minTemperature: 22,
      maxTemperature: 28,
      releaseTemperature: 21,
      targetSpeed: 60,
      activeFanIds: fans.filter((f) => f.barnId === (barns[0]?.id || 'BARN-A')).slice(0, 1).map((f) => f.id),
      priority: 50,
    }
  );
  const [error, setError] = useState('');

  const barnFans = useMemo(
    () => fans.filter((f) => f.barnId === draft.barnId),
    [fans, draft.barnId]
  );

  const validation = useMemo(
    () => validateVentilationStage(draft, fans),
    [draft, fans]
  );

  const toggleFan = (fanId, checked) => {
    setDraft((prev) => ({
      ...prev,
      activeFanIds: checked
        ? [...prev.activeFanIds, fanId]
        : prev.activeFanIds.filter((id) => id !== fanId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Vui lòng nhập tên cấp độ thông gió.');
      return;
    }
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }
    setError('');
    await onSubmit?.(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="stage-name" className="text-xs">
            Tên cấp độ thông gió
          </Label>
          <Input
            id="stage-name"
            value={draft.name}
            onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="stage-barn" className="text-xs">
            Chuồng nuôi
          </Label>
          <Select
            value={draft.barnId}
            onValueChange={(barnId) =>
              setDraft((p) => ({
                ...p,
                barnId,
                activeFanIds: fans.filter((f) => f.barnId === barnId).slice(0, 1).map((f) => f.id),
              }))
            }
          >
            <SelectTrigger id="stage-barn" className="h-9 text-xs">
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
          <Label htmlFor="stage-num" className="text-xs">
            Số cấp độ (1–10)
          </Label>
          <Input
            id="stage-num"
            type="number"
            min={1}
            max={10}
            value={draft.stageNumber}
            onChange={(e) => setDraft((p) => ({ ...p, stageNumber: Number(e.target.value) }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="stage-speed" className="text-xs">
            Tốc độ yêu cầu (%)
          </Label>
          <Input
            id="stage-speed"
            type="number"
            min={0}
            max={100}
            value={draft.targetSpeed}
            onChange={(e) => setDraft((p) => ({ ...p, targetSpeed: Number(e.target.value) }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="stage-min-t" className="text-xs">
            Nhiệt độ kích hoạt từ (°C)
          </Label>
          <Input
            id="stage-min-t"
            type="number"
            step="0.5"
            value={draft.minTemperature}
            onChange={(e) => setDraft((p) => ({ ...p, minTemperature: Number(e.target.value) }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="stage-max-t" className="text-xs">
            Nhiệt độ tối đa (°C)
          </Label>
          <Input
            id="stage-max-t"
            type="number"
            step="0.5"
            value={draft.maxTemperature}
            onChange={(e) => setDraft((p) => ({ ...p, maxTemperature: Number(e.target.value) }))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-text-secondary text-xs font-medium">Quạt tham gia cấp thông gió</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {barnFans.map((fan) => (
            <label
              key={fan.id}
              className="border-border-default flex items-center gap-2 rounded-[var(--radius-md)] border px-2.5 py-2 text-xs"
            >
              <Checkbox
                checked={draft.activeFanIds.includes(fan.id)}
                onCheckedChange={(val) => toggleFan(fan.id, Boolean(val))}
              />
              <span className="truncate font-medium">
                {fan.name} ({fan.code})
              </span>
            </label>
          ))}
        </div>
      </div>

      {(error || !validation.isValid) && (
        <p className="text-[var(--status-fault-fg)] text-xs font-medium">
          {error || validation.errors[0]}
        </p>
      )}
      {validation.warnings.length > 0 && (
        <p className="text-[var(--status-warning-fg)] text-xs">{validation.warnings[0]}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" size="sm" isLoading={isSubmitting}>
          Lưu cấp độ
        </Button>
      </div>
    </form>
  );
}

/**
 * Dialog editor for simulated ventilation stages.
 */
export function VentilationStageEditor({
  open,
  onOpenChange,
  initialStage,
  barns,
  fans,
  isSubmitting,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {initialStage ? 'Chỉnh sửa cấp độ thông gió' : 'Thêm cấp độ thông gió (Mô phỏng)'}
          </DialogTitle>
          <DialogDescription>
            Kiểm tra ràng buộc công suất quạt và chính sách thông gió tối thiểu của chuồng.
          </DialogDescription>
        </DialogHeader>
        <StageEditorForm
          key={initialStage?.id || 'new-stage'}
          initialStage={initialStage}
          barns={barns}
          fans={fans}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
