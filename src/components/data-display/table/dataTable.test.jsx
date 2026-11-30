import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';

const SAMPLE_DATA = [
  { id: 'A-01', name: 'Quạt 1', speed: 1200 },
  { id: 'A-02', name: 'Quạt 2', speed: 800 },
  { id: 'A-03', name: 'Cảm biến 3', speed: 1500 },
];

const COLUMNS = [
  {
    accessorKey: 'id',
    meta: { label: 'Mã' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Mã" />,
  },
  {
    accessorKey: 'name',
    meta: { label: 'Tên' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tên" />,
  },
  {
    accessorKey: 'speed',
    meta: { label: 'Tốc độ' },
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tốc độ" />,
  },
];

describe('DataTable', () => {
  it('supports sorting, global search filtering, and pagination', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={COLUMNS}
        data={SAMPLE_DATA}
        initialPageSize={2}
        pageSizeOptions={[2, 5]}
      />
    );

    // Page 1 shows 2 rows
    expect(screen.getByText('A-01')).toBeInTheDocument();
    expect(screen.getByText('A-02')).toBeInTheDocument();
    expect(screen.queryByText('A-03')).not.toBeInTheDocument();

    // Navigate to next page
    await user.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(screen.getByText('A-03')).toBeInTheDocument();

    // Filter by search
    const searchInput = screen.getByRole('searchbox');
    await user.type(searchInput, 'Cảm biến');
    expect(screen.getByText('A-03')).toBeInTheDocument();
    expect(screen.queryByText('A-01')).not.toBeInTheDocument();

    // Clear search and sort by Tốc độ
    await user.click(screen.getByRole('button', { name: 'Xóa từ khóa tìm kiếm' }));
    await user.click(screen.getByRole('button', { name: 'Tốc độ' }));
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('A-02');
  });
});
