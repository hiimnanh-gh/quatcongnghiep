# Chính sách thông gió tối thiểu & Quyền bộ điều khiển

## 1. Chính sách thông gió tối thiểu (Mô phỏng)

- Tái sử dụng `SIMULATED_MIN_VENTILATION_POLICY` từ `fanMockService.js`: mỗi chuồng (`BARN-A`, `BARN-B`, `BARN-C`) yêu cầu duy trì tối thiểu số quạt đang chạy (`minRunningFans >= 1`).
- Mọi quy tắc tự động dừng quạt hoặc cấp độ thông gió có số quạt thấp hơn `minRunningFans` đều bị đánh dấu lỗi `blocking` và bị chặn kích hoạt.
- Nếu chuồng chưa có chính sách an toàn hợp lệ, hệ thống chặn việc bật cấu hình tự động dừng quạt cho chuồng đó.

## 2. Thứ bậc quyền điều khiển

1. **LOCAL (Tại chỗ)**: Bộ điều khiển vật lý tại chuồng nắm toàn quyền. Tự động hóa web và lệnh từ xa không được phép ghi đè.
2. **AUTO (Tự động tại bộ điều khiển)**: Bộ điều khiển thực thi logic an toàn và cấp độ đã đồng bộ.
3. **REMOTE (Từ xa)**: Cho phép vận hành viên gửi lệnh thủ công có xác nhận.

> Lưu ý: Kiểm tra trên frontend chỉ mang tính hỗ trợ người vận hành. Trong triển khai thực tế, backend và bộ điều khiển PLC/ESP32 phải là lớp thực thi an toàn cuối cùng.
