# Quản lý Cảnh báo & Sự cố (`/alerts`, `/alerts/:alertId`)

> **Trạng thái**: Hoàn thành (TASK 20)

## 1. Vòng đời cảnh báo & Tách biệt mức độ

- **Mức độ nghiêm trọng (`ALERT_SEVERITY`)**: `info` (Thông tin), `warning` (Cảnh báo), `critical` (Nghiêm trọng). Luôn hiển thị kết hợp **biểu tượng + nhãn tiếng Việt + màu ngữ nghĩa**.
- **Trạng thái vòng đời (`ALERT_STATUS`)**: `active` (Chưa xác nhận), `acknowledged` (Đã xác nhận), `resolved` (Đã xử lý).
- **Quy tắc xác nhận (`acknowledgeAlert`)**:
  - Xác nhận cảnh báo chỉ ghi nhận người vận hành đã kiểm tra kèm ghi chú và thời gian.
  - Tuyệt đối **không** tự động đóng (`resolved`), **không** xóa lỗi phần cứng, và **không** làm thay đổi trạng thái quạt hay telemetry.
  - Hỗ trợ xác nhận hàng loạt với báo cáo chi tiết từng cảnh báo thành công/thất bại.

## 2. Đồng bộ thông báo Header (`HeaderNotifications`)

- Đọc trực tiếp từ `useAlerts()` (cùng nguồn `queryKeys.alerts` với `AlertsPage` và `DashboardPage`).
- Mở danh sách thông báo không tự động xác nhận cảnh báo và không ẩn cảnh báo `critical` chưa xử lý.

