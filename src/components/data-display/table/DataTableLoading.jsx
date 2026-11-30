import { TableSkeleton } from '@/components/feedback/TableSkeleton';

/**
 * Loading skeleton wrapper for DataTable.
 */
export function DataTableLoading({ rows = 5, columns = 4 }) {
  return <TableSkeleton rows={rows} columns={columns} />;
}
