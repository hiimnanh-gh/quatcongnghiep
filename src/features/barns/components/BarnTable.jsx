import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/components/data-display/table/DataTable';
import { Button } from '@/components/ui/button';
import { createBarnTableColumns } from '@/features/barns/components/BarnTableColumns';

/**
 * Barn table view reusing the shared generic DataTable.
 */
export function BarnTable({
  items = [],
  loading = false,
  isError = false,
  error = null,
  hasActiveFilters = false,
  canManageBarns = false,
  onRetry,
  onClearFilters,
  onEditBarn,
}) {
  const navigate = useNavigate();

  const columns = useMemo(
    () =>
      createBarnTableColumns({
        canManageBarns,
        onViewDetails: (barn) => navigate(`/barns/${barn.id}`),
        onEdit: onEditBarn,
      }),
    [canManageBarns, navigate, onEditBarn]
  );

  return (
    <DataTable
      columns={columns}
      data={items}
      loading={loading}
      error={isError ? error || 'Không thể tải danh sách chuồng nuôi.' : null}
      onRetry={onRetry}
      searchable={false}
      initialPageSize={10}
      pageSizeOptions={[10, 20, 50]}
      emptyAction={
        hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
            Xóa bộ lọc
          </Button>
        ) : null
      }
    />
  );
}
