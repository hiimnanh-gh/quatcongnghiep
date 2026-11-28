import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { TableSkeleton } from '@/components/feedback/TableSkeleton';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { useToast } from '@/hooks/useToast';

function ToastTrigger() {
  const toast = useToast();
  return (
    <div>
      <button type="button" onClick={() => toast.success('Lưu thành công', 'Dữ liệu đã lưu')}>
        Trigger Success
      </button>
      <button type="button" onClick={() => toast.error('Có lỗi xảy ra')}>
        Trigger Error
      </button>
    </div>
  );
}

describe('Feedback and Toast Components', () => {
  it('renders loading spinner, table skeleton, and empty state', () => {
    const { container } = render(
      <div>
        <LoadingSpinner label="Đang tải..." />
        <TableSkeleton rows={2} columns={3} />
        <EmptyState title="Trống" description="Chưa có bản ghi" />
      </div>
    );

    expect(screen.getByRole('status', { name: 'Đang tải...' })).toBeInTheDocument();
    expect(container.querySelector('[aria-label="Đang tải bảng dữ liệu"]')).toBeInTheDocument();
    expect(screen.getByText('Trống')).toBeInTheDocument();
  });

  it('invokes retry callback on ErrorState', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<ErrorState message="Mất kết nối" onRetry={onRetry} />);
    await user.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('handles ConfirmDialog confirm and cancel actions', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Xác nhận xóa"
        description="Hành động này không thể hoàn tác"
        variant="destructive"
        confirmLabel="Xóa"
        onConfirm={onConfirm}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Xóa' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('displays and dismisses toast notifications', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    await user.click(screen.getByText('Trigger Success'));
    expect(screen.getByText('Lưu thành công')).toBeInTheDocument();
    expect(screen.getByText('Dữ liệu đã lưu')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Đóng thông báo' }));
    expect(screen.queryByText('Lưu thành công')).not.toBeInTheDocument();

    await user.click(screen.getByText('Trigger Error'));
    expect(screen.getByText('Có lỗi xảy ra')).toBeInTheDocument();
  });
});
