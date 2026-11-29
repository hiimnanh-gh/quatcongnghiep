# AgriVent IoT — Vòng đời Lệnh Điều khiển (`Command Lifecycle`)

## 1. Các trạng thái hỗ trợ (`COMMAND_STATUS`)

- `created` → `submitted` → `pending` → `accepted` → trạng thái kết thúc:
  - `confirmed`: Bộ điều khiển mô phỏng xác nhận thiết bị đã đạt trạng thái mới.
  - `rejected`: Bộ điều khiển từ chối do vi phạm chính sách, chế độ `LOCAL`/`AUTO`, lỗi phần cứng hoặc tham số không hợp lệ.
  - `timeout`: Thiết bị ngoại tuyến hoặc quá thời gian phản hồi (kết quả thực thi **chưa chắc chắn**, không tự động gửi lại).
  - `failed`: Lỗi truyền thông hoặc hệ thống.

## 2. Nguyên tắc Đồng bộ Dữ liệu

1. **Không cập nhật lạc quan (`No Optimistic Actual State`)**: Khi gửi lệnh, `fanMockService.sendFanCommand` chỉ cập nhật `requestedSpeed` / `requestedMode` và tạo bản ghi lệnh ở trạng thái `pending`.
2. **Chỉ cập nhật telemetry thực tế khi `confirmed`**: `actualOperatingState`, `actualSpeed`, `actualMode`, `rpm` và `power` chỉ thay đổi sau khi bộ điều khiển mô phỏng chuyển lệnh sang `confirmed`.
3. **Đồng bộ liên trang**: `useCommandStatus` theo dõi vòng đời lệnh và tự động invalidate cache `['fans']`, `['barns']`, `['energy']`, `['history']` để Dashboard, BarnsPage, BarnDetailPage, SCADA 2D, FansPage và FanDetailPage luôn nhất quán.
