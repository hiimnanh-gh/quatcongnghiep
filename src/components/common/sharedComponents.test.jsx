import { render, screen } from '@testing-library/react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { InfoRow } from '@/components/data-display/InfoRow';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricValue } from '@/components/data-display/MetricValue';
import { TrendIndicator } from '@/components/data-display/TrendIndicator';
import { Button } from '@/components/ui/button';

describe('Shared Application Components', () => {
  it('renders PageHeader title, description, breadcrumbs, and actions', () => {
    render(
      <PageHeader
        breadcrumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Chi tiết' }]}
        title="Tiêu đề trang"
        description="Mô tả trang"
        actions={<Button>Hành động</Button>}
      />
    );

    expect(screen.getByRole('heading', { name: 'Tiêu đề trang' })).toBeInTheDocument();
    expect(screen.getByText('Mô tả trang')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Trang chủ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hành động' })).toBeInTheDocument();
  });

  it('renders MetricValue accurately for zero, null, undefined, and invalid numbers', () => {
    const { rerender } = render(<MetricValue value={0} unit="RPM" />);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('RPM')).toBeInTheDocument();

    rerender(<MetricValue value={null} unit="°C" />);
    expect(screen.getByText('—')).toBeInTheDocument();

    rerender(<MetricValue value={undefined} unit="%" unavailableLabel="Không có" />);
    expect(screen.getByText('Không có')).toBeInTheDocument();

    rerender(<MetricValue value={Number.NaN} unit="kW" />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('renders MetricCard loading and unavailable states', () => {
    const { rerender, container } = render(<MetricCard label="Nhiệt độ" loading />);
    expect(container.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();

    rerender(<MetricCard label="Nhiệt độ" unavailable status="warning" />);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('Cảnh báo')).toBeInTheDocument();
  });

  it('renders StatusBadge supported statuses and safe unknown fallback', () => {
    const { rerender } = render(<StatusBadge status="running" />);
    expect(screen.getByText('Đang hoạt động')).toBeInTheDocument();

    rerender(<StatusBadge status="fault" />);
    expect(screen.getByText('Gặp sự cố')).toBeInTheDocument();

    rerender(<StatusBadge status="nonexistent-status" />);
    expect(screen.getByText('Không xác định')).toBeInTheDocument();
  });

  it('renders ConnectionIndicator and ModeBadge states', () => {
    render(
      <div>
        <ConnectionIndicator status="connected" />
        <ConnectionIndicator status="disconnected" />
        <ModeBadge mode="AUTO" />
        <ModeBadge mode="LOCAL" />
      </div>
    );

    expect(screen.getByText('Đã kết nối')).toBeInTheDocument();
    expect(screen.getByText('Mất kết nối')).toBeInTheDocument();
    expect(screen.getByText('Tự động')).toBeInTheDocument();
    expect(screen.getByText('Điều khiển tại chỗ')).toBeInTheDocument();
  });

  it('handles invalid timestamps in LastUpdated safely', () => {
    const { rerender } = render(<LastUpdated timestamp={null} />);
    expect(screen.getByText('Chưa có dữ liệu')).toBeInTheDocument();

    rerender(<LastUpdated timestamp="invalid-ts" />);
    expect(screen.getByText('Chưa có dữ liệu')).toBeInTheDocument();
  });

  it('keeps TrendIndicator direction independent of sentiment', () => {
    render(
      <div>
        <TrendIndicator
          direction="up"
          value={5}
          unit="%"
          sentiment="negative"
          comparisonLabel="tăng tải"
        />
        <TrendIndicator
          direction="down"
          value={3}
          unit="%"
          sentiment="positive"
          comparisonLabel="giảm tải"
        />
      </div>
    );

    expect(screen.getByText('5 %')).toBeInTheDocument();
    expect(screen.getByText('tăng tải')).toBeInTheDocument();
    expect(screen.getByText('3 %')).toBeInTheDocument();
    expect(screen.getByText('giảm tải')).toBeInTheDocument();
  });

  it('renders InfoRow label, value, unit, and missing fallback', () => {
    render(
      <div>
        <InfoRow label="Mã thiết bị" value="DEV-01" technical copyable />
        <InfoRow label="Tốc độ" value={1450} unit="RPM" />
        <InfoRow label="Trống" value={null} />
      </div>
    );

    expect(screen.getByText('Mã thiết bị')).toBeInTheDocument();
    expect(screen.getByText('DEV-01')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sao chép Mã thiết bị/i })).toBeInTheDocument();
    expect(screen.getByText('1450 RPM')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
