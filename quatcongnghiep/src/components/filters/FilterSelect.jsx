import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/utils/cnUtility';

const ALL_VALUE = '__all__';

/**
 * Controlled single-select filter dropdown.
 * @param {object} props
 * @param {string} [props.value]
 * @param {(value: string) => void} props.onChange
 * @param {Array<{ value: string, label: string, disabled?: boolean }>} props.options
 * @param {string} [props.placeholder]
 * @param {string} [props.allLabel]
 * @param {string} [props.ariaLabel]
 * @param {string} [props.className]
 */
export function FilterSelect({
  value = '',
  onChange,
  options = [],
  placeholder = 'Chọn bộ lọc',
  allLabel = 'Tất cả',
  ariaLabel = 'Bộ lọc',
  className,
}) {
  const selectValue = value || ALL_VALUE;

  const handleValueChange = (next) => {
    onChange?.(next === ALL_VALUE ? '' : next);
  };

  return (
    <Select value={selectValue} onValueChange={handleValueChange}>
      <SelectTrigger aria-label={ariaLabel} className={cn('w-full sm:w-48', className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
