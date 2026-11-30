import { DataTableColumnVisibility } from '@/components/data-display/table/DataTableColumnVisibility';
import { SearchInput } from '@/components/filters/SearchInput';
import { cn } from '@/utils/cnUtility';

/**
 * Responsive toolbar for DataTable search, filters, and column visibility.
 * @param {object} props
 * @param {object} props.table
 * @param {string} [props.searchValue]
 * @param {(value: string) => void} [props.onSearchChange]
 * @param {string} [props.searchPlaceholder]
 * @param {boolean} [props.showColumnVisibility]
 * @param {import('react').ReactNode} [props.children]
 * @param {string} [props.className]
 */
export function DataTableToolbar({
  table,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm trong bảng...',
  showColumnVisibility = true,
  children,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {typeof onSearchChange === 'function' && (
          <SearchInput
            value={searchValue}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
            ariaLabel={searchPlaceholder}
            className="w-full sm:w-64"
          />
        )}
        {children}
      </div>

      {showColumnVisibility && table && (
        <div className="flex shrink-0 items-center gap-2">
          <DataTableColumnVisibility table={table} />
        </div>
      )}
    </div>
  );
}
