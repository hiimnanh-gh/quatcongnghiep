import { StatusBadge } from '@/components/common/StatusBadge';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { DataTableRowActions } from '@/components/data-display/table/DataTableRowActions';
import { Checkbox } from '@/components/ui/checkbox';

const DEMO_ROWS = [
  { id: 'DEMO-01', name: 'Mục minh họa A', value: 120, status: 'running' },
  { id: 'DEMO-02', name: 'Mục minh họa B', value: 85, status: 'warning' },
  { id: 'DEMO-03', name: 'Mục minh họa C', value: 0, status: 'stopped' },
  { id: 'DEMO-04', name: 'Mục minh họa D', value: 210, status: 'fault' },
];

const COLUMNS = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        aria-label="Chọn tất cả"
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Chọn ${row.original.id}`}
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'id',
    meta: { label: 'Mã mẫu' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Mã mẫu" />,
    cell: ({ row }) => <span className="font-technical">{row.getValue('id')}</span>,
  },
  {
    accessorKey: 'name',
    meta: { label: 'Tên hiển thị' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tên hiển thị" />,
  },
  {
    accessorKey: 'value',
    meta: { label: 'Giá trị' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Giá trị" />,
    cell: ({ row }) => <span className="font-technical">{row.getValue('value')}</span>,
  },
  {
    accessorKey: 'status',
    meta: { label: 'Trạng thái' },
    header: 'Trạng thái',
    cell: ({ row }) => <StatusBadge status={row.getValue('status')} size="sm" />,
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <DataTableRowActions row={row} actions={[{ label: 'Xem chi tiết', onClick: () => {} }]} />
    ),
  },
];

export function DataTableShowcaseSection() {
  return (
    <DataTable
      columns={COLUMNS}
      data={DEMO_ROWS}
      enableRowSelection
      initialPageSize={10}
      searchPlaceholder="Tìm theo mã hoặc tên mẫu..."
    />
  );
}
