import { LayoutDashboard, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Button } from '@/components/ui/button';
import { MainLayout } from '@/layouts/MainLayout';

/**
 * Application Shell preview mounted at the root route prior to feature routing.
 */
export function ShellPreviewPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <PageHeader
          icon={<LayoutDashboard className="h-5 w-5" />}
          title="Tổng quan"
          description="Hệ thống quản lý thông gió chuồng chăn nuôi thông minh"
          actions={
            import.meta.env.DEV ? (
              <Button asChild variant="outline">
                <Link to="/_dev/design-system">
                  <Palette className="h-4 w-4" aria-hidden="true" />
                  <span>Xem hệ thống thiết kế</span>
                </Link>
              </Button>
            ) : null
          }
        />

        <CardContainer
          title="Khung giao diện ứng dụng đã sẵn sàng"
          description="Đây là bản xem trước của Application Shell (Branding, Sidebar, Header, Mobile Drawer và Theme)."
        >
          <p className="text-text-secondary text-sm leading-relaxed">
            Các trang nghiệp vụ (Giám sát chuồng nuôi, Điều khiển quạt, Cảm biến môi trường, Tự động
            hóa, Điện năng và Cảnh báo) sẽ được tích hợp trong các giai đoạn tiếp theo.
          </p>
        </CardContainer>
      </div>
    </MainLayout>
  );
}
