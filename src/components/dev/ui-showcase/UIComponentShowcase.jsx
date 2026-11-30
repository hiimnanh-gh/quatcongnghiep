import { ButtonShowcase } from '@/components/dev/ui-showcase/ButtonShowcase';
import { DataDisplayShowcase } from '@/components/dev/ui-showcase/DataDisplayShowcase';
import { FeedbackShowcase } from '@/components/dev/ui-showcase/FeedbackShowcase';
import { FormShowcase } from '@/components/dev/ui-showcase/FormShowcase';
import { NavigationShowcase } from '@/components/dev/ui-showcase/NavigationShowcase';
import { OverlayShowcase } from '@/components/dev/ui-showcase/OverlayShowcase';
import { SelectionShowcase } from '@/components/dev/ui-showcase/SelectionShowcase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Isolated development-only showcase for all shared low-level UI primitives.
 */
export function UIComponentShowcase() {
  return (
    <section className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Nút bấm (Button & IconButton)</CardTitle>
          <CardDescription>
            Các biến thể, kích thước, trạng thái tải và vô hiệu hóa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ButtonShowcase />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Biểu mẫu (Input, Label, Textarea, Select)</CardTitle>
          <CardDescription>Các trường nhập liệu chuẩn và danh sách chọn.</CardDescription>
        </CardHeader>
        <CardContent>
          <FormShowcase />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lựa chọn (Checkbox, RadioGroup, Switch, Slider)</CardTitle>
          <CardDescription>Các thành phần điều khiển lựa chọn cơ bản.</CardDescription>
        </CardHeader>
        <CardContent>
          <SelectionShowcase />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Phản hồi (Badge, Progress, Skeleton)</CardTitle>
          <CardDescription>
            Nhãn trạng thái tổng quát, thanh tiến trình và khung chờ.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FeedbackShowcase />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Lớp phủ (Tooltip, Popover, DropdownMenu, Dialog, AlertDialog, Sheet)
          </CardTitle>
          <CardDescription>Các thành phần nổi và hộp thoại có hỗ trợ bàn phím.</CardDescription>
        </CardHeader>
        <CardContent>
          <OverlayShowcase />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Điều hướng nội bộ (Tabs & Accordion)</CardTitle>
          <CardDescription>Chuyển đổi thẻ và vùng nội dung đóng mở.</CardDescription>
        </CardHeader>
        <CardContent>
          <NavigationShowcase />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hiển thị dữ liệu (Avatar, Separator, ScrollArea, Table)</CardTitle>
          <CardDescription>Cấu trúc bảng cơ bản và vùng cuộn.</CardDescription>
        </CardHeader>
        <CardContent>
          <DataDisplayShowcase />
        </CardContent>
      </Card>
    </section>
  );
}
