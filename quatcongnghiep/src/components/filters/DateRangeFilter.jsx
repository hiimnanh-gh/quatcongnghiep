import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cnUtility';

/**
 * Controlled date-range filter (from / to) compatible with URL query param sync.
 * @param {object} props
 * @param {{ from?: string, to?: string }} [props.value]
 * @param {(range: { from: string, to: string }) => void} props.onChange
 * @param {string} [props.className]
 */
export function DateRangeFilter({ value = {}, onChange, className }) {
  const from = value.from || '';
  const to = value.to || '';

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <div className="flex items-center gap-1.5">
        <Label htmlFor="filter-date-from" className="text-text-secondary text-xs">
          Từ ngày
        </Label>
        <Input
          id="filter-date-from"
          type="date"
          value={from}
          max={to || undefined}
          onChange={(event) => onChange?.({ from: event.target.value, to })}
          className="w-auto"
        />
      </div>
      <div className="flex items-center gap-1.5">
        <Label htmlFor="filter-date-to" className="text-text-secondary text-xs">
          Đến ngày
        </Label>
        <Input
          id="filter-date-to"
          type="date"
          value={to}
          min={from || undefined}
          onChange={(event) => onChange?.({ from, to: event.target.value })}
          className="w-auto"
        />
      </div>
    </div>
  );
}
