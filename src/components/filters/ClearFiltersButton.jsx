import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Reusable button to reset active filters.
 * @param {object} props
 * @param {() => void} props.onClear
 * @param {number} [props.activeCount]
 * @param {string} [props.label]
 * @param {string} [props.className]
 */
export function ClearFiltersButton({ onClear, activeCount = 0, label = 'Xóa bộ lọc', className }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClear}
      disabled={activeCount === 0}
      leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
      className={className}
    >
      {activeCount > 0 ? `${label} (${activeCount})` : label}
    </Button>
  );
}
