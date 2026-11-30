import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { IconButton } from '@/components/ui/icon-button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/utils/cnUtility';

/**
 * Pagination and page-size controls for DataTable.
 * @param {object} props
 * @param {object} props.table - TanStack Table instance.
 * @param {number[]} [props.pageSizeOptions]
 * @param {boolean} [props.showSelectedCount]
 * @param {string} [props.className]
 */
export function DataTablePagination({
  table,
  pageSizeOptions = [10, 20, 50],
  showSelectedCount = false,
  className,
}) {
  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const pageCount = Math.max(1, table.getPageCount());
  const selectedCount = table.getFilteredSelectedRowModel().rows.length;
  const totalCount = table.getFilteredRowModel().rows.length;

  return (
    <div
      className={cn(
        'flex flex-col gap-3 pt-2 text-xs sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="text-text-secondary">
        {showSelectedCount ? (
          <span>
            Đã chọn <strong className="text-text-primary">{selectedCount}</strong> / {totalCount}{' '}
            dòng
          </span>
        ) : (
          <span>
            Tổng cộng <strong className="text-text-primary">{totalCount}</strong> dòng
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <div className="flex items-center gap-2">
          <span className="text-text-secondary">Số dòng</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => table.setPageSize(Number(value))}
          >
            <SelectTrigger aria-label="Số dòng mỗi trang" className="h-8 w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <span className="text-text-secondary tabular-nums">
          Trang <strong className="text-text-primary">{pageIndex + 1}</strong> / {pageCount}
        </span>

        <div className="flex items-center gap-1">
          <IconButton
            ariaLabel="Trang đầu"
            variant="outline"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            className="h-8 w-8 min-h-0 min-w-0"
          >
            <ChevronsLeft className="h-4 w-4" />
          </IconButton>
          <IconButton
            ariaLabel="Trang trước"
            variant="outline"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-8 w-8 min-h-0 min-w-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </IconButton>
          <IconButton
            ariaLabel="Trang sau"
            variant="outline"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="h-8 w-8 min-h-0 min-w-0"
          >
            <ChevronRight className="h-4 w-4" />
          </IconButton>
          <IconButton
            ariaLabel="Trang cuối"
            variant="outline"
            onClick={() => table.setPageIndex(pageCount - 1)}
            disabled={!table.getCanNextPage()}
            className="h-8 w-8 min-h-0 min-w-0"
          >
            <ChevronsRight className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
