import { EmptyState } from '@/components/feedback/EmptyState';

/**
 * Empty state wrapper for DataTable.
 */
export function DataTableEmptyState({
  title = 'Không có dữ liệu phù hợp',
  description = 'Không tìm thấy bản ghi nào khớp với điều kiện hiện tại.',
  action,
}) {
  return <EmptyState title={title} description={description} action={action} />;
}
