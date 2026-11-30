import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/utils/cnUtility';

/**
 * Controlled search input with optional debounced change callback and clear button.
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {(value: string) => void} [props.onDebouncedChange]
 * @param {number} [props.debounceMs]
 * @param {string} [props.placeholder]
 * @param {string} [props.ariaLabel]
 * @param {string} [props.className]
 */
export function SearchInput({
  value = '',
  onChange,
  onDebouncedChange,
  debounceMs = 300,
  placeholder = 'Tìm kiếm...',
  ariaLabel = 'Tìm kiếm',
  className,
}) {
  const debouncedValue = useDebounce(value, debounceMs);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (typeof onDebouncedChange === 'function') {
      onDebouncedChange(debouncedValue);
    }
  }, [debouncedValue, onDebouncedChange]);

  return (
    <div className={cn('relative flex items-center', className)}>
      <Search
        className="text-text-muted pointer-events-none absolute left-3 h-4 w-4"
        aria-hidden="true"
      />
      <Input
        type="text"
        role="searchbox"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="pr-9 pl-9"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Xóa từ khóa tìm kiếm"
          className="text-text-muted hover:text-text-primary absolute right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-sm transition-colors"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
