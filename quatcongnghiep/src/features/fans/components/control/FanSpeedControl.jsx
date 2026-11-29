import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { SpeedPresetButtons } from '@/features/fans/components/control/SpeedPresetButtons';
import { createSpeedCommandSchema } from '@/features/fans/utils/commandValidators';

/**
 * Reusable variable-speed control where slider/input updates local draft only
 * and submits solely when the user explicitly clicks Apply.
 */
export function FanSpeedControl({
  supportsSpeedControl = false,
  minSpeed = 20,
  maxSpeed = 100,
  confirmedSpeed,
  requestedSpeed,
  canSetSpeed = false,
  disabledReason = '',
  isSubmitting = false,
  onApplySpeed,
}) {
  const initialDraft =
    typeof confirmedSpeed === 'number' && confirmedSpeed >= minSpeed ? confirmedSpeed : minSpeed;
  const [draftSpeed, setDraftSpeed] = useState(initialDraft);
  const [prevConfirmedSpeed, setPrevConfirmedSpeed] = useState(confirmedSpeed);
  const [validationError, setValidationError] = useState('');

  if (confirmedSpeed !== prevConfirmedSpeed) {
    setPrevConfirmedSpeed(confirmedSpeed);
    if (typeof confirmedSpeed === 'number' && confirmedSpeed >= minSpeed) {
      setDraftSpeed(confirmedSpeed);
    }
  }

  if (!supportsSpeedControl) {
    return (
      <div className="border-border-default bg-bg-muted/30 rounded-[var(--radius-md)] border p-3 text-xs">
        <p className="text-text-secondary font-medium">Điều chỉnh tốc độ</p>
        <p className="text-text-muted mt-1">
          Quạt này chỉ hỗ trợ Bật/Tắt (ON/OFF), không hỗ trợ điều chỉnh tốc độ biến tần.
        </p>
      </div>
    );
  }

  const handleApply = () => {
    const schema = createSpeedCommandSchema(minSpeed, maxSpeed);
    const parsed = schema.safeParse({ speed: draftSpeed });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message || 'Tốc độ không hợp lệ.');
      return;
    }
    setValidationError('');
    onApplySpeed?.(parsed.data.speed);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-text-secondary font-medium">Điều chỉnh tốc độ (%)</span>
        <span className="font-mono-tech text-text-muted">
          Xác nhận: {typeof confirmedSpeed === 'number' ? `${confirmedSpeed}%` : '—'} · Yêu cầu:{' '}
          {typeof requestedSpeed === 'number' ? `${requestedSpeed}%` : '—'}
        </span>
      </div>

      <Slider
        aria-label="Thanh trượt tốc độ quạt"
        min={minSpeed}
        max={maxSpeed}
        step={5}
        value={[Math.min(maxSpeed, Math.max(minSpeed, Number(draftSpeed) || minSpeed))]}
        disabled={!canSetSpeed || isSubmitting}
        onValueChange={([next]) => {
          setValidationError('');
          setDraftSpeed(next);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SpeedPresetButtons
          minSpeed={minSpeed}
          maxSpeed={maxSpeed}
          selectedSpeed={Number(draftSpeed)}
          disabled={!canSetSpeed || isSubmitting}
          onSelect={(val) => {
            setValidationError('');
            setDraftSpeed(val);
          }}
        />

        <div className="flex items-center gap-2">
          <Input
            type="number"
            aria-label="Nhập tốc độ phần trăm"
            min={minSpeed}
            max={maxSpeed}
            value={draftSpeed}
            disabled={!canSetSpeed || isSubmitting}
            onChange={(event) => {
              setValidationError('');
              setDraftSpeed(event.target.value);
            }}
            className="font-mono-tech h-8 w-20 text-xs"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={!canSetSpeed || isSubmitting}
            onClick={handleApply}
            title={disabledReason || 'Áp dụng tốc độ yêu cầu'}
          >
            Áp dụng
          </Button>
        </div>
      </div>

      {validationError && (
        <p className="text-[var(--status-fault-fg)] text-xs font-medium">{validationError}</p>
      )}
    </div>
  );
}
