import { useState } from 'react';
import { flexRender } from '@tanstack/react-table';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
} from '@tanstack/react-table/legacy';
import { DataTableEmptyState } from '@/components/data-display/table/DataTableEmptyState';
import { DataTableLoading } from '@/components/data-display/table/DataTableLoading';
import { DataTablePagination } from '@/components/data-display/table/DataTablePagination';
import { DataTableToolbar } from '@/components/data-display/table/DataTableToolbar';
import { ErrorState } from '@/components/feedback/ErrorState';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/utils/cnUtility';

/**
 * Generic feature-agnostic DataTable powered by TanStack Table.
 * @param {object} props
 * @param {Array} props.columns
 * @param {Array} [props.data]
 * @param {boolean} [props.loading]
 * @param {Error|string|null} [props.error]
 * @param {() => void} [props.onRetry]
 * @param {boolean} [props.searchable]
 * @param {string} [props.searchPlaceholder]
 * @param {boolean} [props.enablePagination]
 * @param {number} [props.initialPageSize]
 * @param {number[]} [props.pageSizeOptions]
 * @param {boolean} [props.enableRowSelection]
 * @param {boolean} [props.stickyHeader]
 * @param {boolean} [props.manualPagination]
 * @param {boolean} [props.manualSorting]
 * @param {boolean} [props.manualFiltering]
 * @param {number} [props.pageCount]
 * @param {import('react').ReactNode} [props.toolbarContent]
 * @param {import('react').ReactNode} [props.emptyAction]
 * @param {string} [props.className]
 */
export function DataTable({
  columns = [],
  data = [],
  loading = false,
  error = null,
  onRetry,
  searchable = true,
  searchPlaceholder = 'Tìm kiếm...',
  enablePagination = true,
  initialPageSize = 10,
  pageSizeOptions = [10, 20, 50],
  enableRowSelection = false,
  stickyHeader = false,
  manualPagination = false,
  manualSorting = false,
  manualFiltering = false,
  pageCount,
  toolbarContent,
  emptyAction,
  className,
}) {
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  const table = useLegacyTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
      pagination,
    },
    enableRowSelection,
    manualPagination,
    manualSorting,
    manualFiltering,
    ...(typeof pageCount === 'number' ? { pageCount } : {}),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    ...(!manualSorting ? { getSortedRowModel: getSortedRowModel() } : {}),
    ...(!manualFiltering ? { getFilteredRowModel: getFilteredRowModel() } : {}),
    ...(enablePagination && !manualPagination
      ? { getPaginationRowModel: getPaginationRowModel() }
      : {}),
  });

  const rows = table.getRowModel().rows;

  return (
    <div className={cn('space-y-4', className)}>
      {(searchable || toolbarContent) && (
        <DataTableToolbar
          table={table}
          searchValue={globalFilter}
          onSearchChange={searchable ? setGlobalFilter : undefined}
          searchPlaceholder={searchPlaceholder}
        >
          {toolbarContent}
        </DataTableToolbar>
      )}

      {error ? (
        <ErrorState
          message={typeof error === 'string' ? error : error?.message}
          onRetry={onRetry}
        />
      ) : loading ? (
        <DataTableLoading rows={5} columns={Math.max(3, columns.length)} />
      ) : rows.length === 0 ? (
        <DataTableEmptyState action={emptyAction} />
      ) : (
        <div className="border-border-default bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
          <Table>
            <TableHeader className={stickyHeader ? 'sticky top-0 z-10' : undefined}>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                  className={row.getIsSelected() ? 'bg-brand-primary-subtle' : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {enablePagination && !loading && !error && rows.length > 0 && (
        <DataTablePagination
          table={table}
          pageSizeOptions={pageSizeOptions}
          showSelectedCount={enableRowSelection}
        />
      )}
    </div>
  );
}
