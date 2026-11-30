# Lịch sử vận hành & Xuất báo cáo (`/history`)

## 1. Cấu trúc trang `/history`

- **4 Tab đồng bộ URL**: `Tất cả hoạt động` (`ActivityTimeline`), `Lệnh điều khiển` (`CommandHistoryTable`), `Tự động hóa` (`AutomationHistoryTable`), `Nhật ký hệ thống` (`AuditLogTable`).
- **Phân tách trạng thái vòng đời lệnh**: `SUBMITTED`, `PENDING`, `ACCEPTED` (đã tiếp nhận nhưng chưa xác nhận thực thi), `CONFIRMED`, `REJECTED`, `TIMEOUT` (kết quả có thể không chắc chắn), `FAILED`. Không cung cấp nút tự động gửi lại lệnh thiết bị vật lý.

## 2. Xuất báo cáo CSV an toàn

- Cả `/alerts` và `/history` đều tái sử dụng `sanitizeCsvCell` từ `energyExport.js` để mã hóa UTF-8 BOM (tương thích tiếng Việt) và ngăn chèn công thức bảng tính (`=`, `+`, `-`, `@`).

