import { ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/utils/cnUtility';

/**
 * Controlled multi-select filter popover.
 * @param {object} props
 * @param {string} props.label
 * @param {string[]} [props.values]
 * @param {(values: string[]) => void} props.onChange
 * @param {Array<{ value: string, label: string }>} props.options
 * @param {string} [props.className]
 */
export function MultiSelectFilter({
  label = 'Chọn nhiều',
  values = [],
  onChange,
  options = [],
  className,
}) {
  const toggleOption = (optionValue) => {
    const exists = values.includes(optionValue);
    const next = exists ? values.filter((item) => item !== optionValue) : [...values, optionValue];
    onChange?.(next);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn('justify-between gap-2', className)}
          trailingIcon={<ChevronDown className="h-4 w-4 opacity-70" />}
        >
          <span>{label}</span>
          {values.length > 0 && (
            <Badge variant="secondary" className="px-1.5 py-0 text-[11px]">
              {values.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-3">
        <div className="space-y-2">
          <p className="text-text-muted text-xs font-semibold">{label}</p>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {options.map((opt) => {
              const id = `multi-filter-${opt.value}`;
              const checked = values.includes(opt.value);
              return (
                <div key={opt.value} className="flex items-center gap-2">
                  <Checkbox
                    id={id}
                    checked={checked}
                    onCheckedChange={() => toggleOption(opt.value)}
                  />
                  <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
                    {opt.label}
                  </Label>
                </div>
              );
            })}
          </div>
          {values.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onChange?.([])}
              className="w-full justify-center text-xs"
            >
              Bỏ chọn tất cả
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
