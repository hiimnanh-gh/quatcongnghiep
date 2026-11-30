import { Building2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/utils/cnUtility';

/**
 * Controlled farm selector component accepting farm options through props.
 * @param {object} props
 * @param {Array<{ id: string, name: string }>} [props.farms]
 * @param {string} [props.value]
 * @param {(farmId: string) => void} [props.onChange]
 * @param {string} [props.className]
 */
export function FarmSelector({ farms = [], value = '', onChange, className }) {
  if (!farms.length) {
    return (
      <div
        aria-label="Chọn trang trại"
        className={cn(
          'border-border-default bg-bg-muted text-text-muted hidden h-9 items-center gap-2 rounded-[var(--radius-md)] border px-3 text-xs sm:inline-flex',
          className
        )}
      >
        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Chưa có trang trại</span>
      </div>
    );
  }

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Chọn trang trại"
        className={cn('h-9 w-44 text-xs sm:w-52', className)}
      >
        <SelectValue placeholder="Chọn trang trại" />
      </SelectTrigger>
      <SelectContent>
        {farms.map((farm) => (
          <SelectItem key={farm.id} value={farm.id}>
            {farm.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
