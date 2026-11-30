import { CardContainer } from '@/components/data-display/CardContainer';
import { ChartShowcaseSection } from '@/components/dev/advanced-showcase/ChartShowcaseSection';
import { DataTableShowcaseSection } from '@/components/dev/advanced-showcase/DataTableShowcaseSection';
import { FeedbackShowcaseSection } from '@/components/dev/advanced-showcase/FeedbackShowcaseSection';
import { FilterShowcaseSection } from '@/components/dev/advanced-showcase/FilterShowcaseSection';

/**
 * Isolated development-only showcase for feedback, filters, DataTable, and charts.
 */
export function AdvancedSharedShowcase() {
  return (
    <section className="space-y-6">
      <CardContainer
        title="Phản hồi hệ thống, Thông báo & Xác nhận"
        description="Minh họa các trạng thái tải, rỗng, lỗi, mất kết nối, dữ liệu cũ, Toast và ConfirmDialog."
      >
        <FeedbackShowcaseSection />
      </CardContainer>

      <CardContainer
        title="Bộ lọc & Thanh công cụ dùng chung"
        description="Tìm kiếm có debounce, chọn đơn, chọn nhiều, khoảng ngày và chuyển đổi chế độ xem."
      >
        <FilterShowcaseSection />
      </CardContainer>

      <CardContainer
        title="Bảng dữ liệu dùng chung (TanStack Table)"
        description="Hỗ trợ sắp xếp, tìm kiếm, chọn dòng, ẩn/hiện cột và phân trang."
      >
        <DataTableShowcaseSection />
      </CardContainer>

      <ChartShowcaseSection />
    </section>
  );
}
