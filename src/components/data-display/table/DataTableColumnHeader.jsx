import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

/**
 * Sortable column header button for DataTable.
 * @param {object} props
 * @param {object} props.column - TanStack Table column instance.
 * @param {string} props.title
 * @param {string} [props.className]
 */
export function DataTableColumnHeader({ column, title, className }) {
  if (!column?.getCanSort?.()) {
    return <span className={className}>{title}</span>;
  }

  const sorted = column.getIsSorted();

  return (
    <button
      type="button"
      onClick={() => column.toggleSorting(sorted === 'asc')}
      className={cn(
        'text-text-secondary hover:text-text-primary inline-flex items-center gap-1.5 font-semibold transition-colors',
        className
      )}
    >
      <span>{title}</span>
      {sorted === 'asc' ? (
        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
      ) : sorted === 'desc' ? (
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <ArrowUpDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
      )}
    </button>
  );
}
