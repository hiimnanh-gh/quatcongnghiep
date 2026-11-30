import { Button } from '@/components/ui/button';

const DEFAULT_PRESETS = [30, 50, 75, 100];

/**
 * Configurable speed preset buttons filtered to device min/max capability bounds.
 */
export function SpeedPresetButtons({
  minSpeed = 20,
  maxSpeed = 100,
  selectedSpeed,
  disabled = false,
  onSelect,
}) {
  const presets = DEFAULT_PRESETS.filter((val) => val >= minSpeed && val <= maxSpeed);

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Mức tốc độ nhanh">
      {presets.map((preset) => (
        <Button
          key={preset}
          type="button"
          size="sm"
          variant={selectedSpeed === preset ? 'secondary' : 'outline'}
          disabled={disabled}
          onClick={() => onSelect?.(preset)}
          className="font-mono-tech h-7 px-2.5 text-xs"
        >
          {preset}%
        </Button>
      ))}
    </div>
  );
}
