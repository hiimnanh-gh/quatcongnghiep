import { Fan, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { SectionHeader } from '@/components/common/SectionHeader';
import { Button } from '@/components/ui/button';

export function PageHeaderShowcase() {
  return (
    <div className="space-y-6">
      <div className="border-border-default rounded-lg border p-4">
        <PageHeader
          breadcrumbs={[{ label: 'Trang chủ', href: '#top' }, { label: 'Dữ liệu minh họa' }]}
          icon={<Fan className="h-5 w-5" />}
          title="Tiêu đề trang minh họa"
          description="Mô tả ngắn gọn mục đích của trang hiển thị trong môi trường phát triển."
          secondaryActions={<Button variant="outline">Làm mới</Button>}
          actions={<Button leadingIcon={<RefreshCw className="h-4 w-4" />}>Thao tác chính</Button>}
        />
      </div>

      <div className="border-border-default rounded-lg border p-4">
        <SectionHeader
          title="Tiêu đề phân khu minh họa"
          description="Thông tin phụ cho một nhóm nội dung."
          actions={
            <Button size="sm" variant="ghost">
              Xem thêm
            </Button>
          }
        />
      </div>
    </div>
  );
}
