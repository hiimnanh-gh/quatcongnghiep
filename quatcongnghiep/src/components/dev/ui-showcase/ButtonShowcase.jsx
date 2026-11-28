import { ArrowRight, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';

export function ButtonShowcase() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="default">Mặc định</Button>
        <Button variant="secondary">Phụ</Button>
        <Button variant="outline">Viền</Button>
        <Button variant="ghost">Trong suốt</Button>
        <Button variant="destructive">Cảnh báo xóa</Button>
        <Button variant="link">Liên kết</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">Nhỏ</Button>
        <Button size="default" leadingIcon={<Plus className="h-4 w-4" />}>
          Thêm mới
        </Button>
        <Button size="lg" trailingIcon={<ArrowRight className="h-4 w-4" />}>
          Tiếp tục
        </Button>
        <Button isLoading>Đang xử lý</Button>
        <Button disabled>Vô hiệu hóa</Button>
        <IconButton ariaLabel="Làm mới" variant="outline">
          <RefreshCw className="h-4 w-4" />
        </IconButton>
        <IconButton ariaLabel="Xóa mục" variant="destructive">
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
}
