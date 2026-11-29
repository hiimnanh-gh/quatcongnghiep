# AgriVent IoT — Chính sách & Kiến trúc Điều khiển Quạt (Mô phỏng)

## 1. Phân tách Trạng thái Thực tế và Yêu cầu

- Giao diện luôn tách riêng **trạng thái xác nhận thực tế** (`actualOperatingState`, `actualSpeed`, `actualMode`) khỏi **giá trị yêu cầu** (`requestedSpeed`, `requestedMode`).
- Khi người dùng kéo thanh trượt tốc độ (`FanSpeedControl`), chỉ cập nhật state nháp cục bộ; lệnh chỉ được gửi khi người dùng nhấn **Áp dụng** và xác nhận qua `CommandConfirmDialog`.

## 2. Quy tắc Đủ điều kiện Điều khiển (`fanControlPolicy.js`)

Một lệnh điều khiển từ xa chỉ được phép thực thi khi thỏa mãn đồng thời:

1. **Quyền hạn**: Người dùng có quyền `PERMISSIONS.CONTROL_FANS`.
2. **Kết nối & Độ tươi dữ liệu**: `connectionStatus === 'online'` (khóa với `offline`, `stale`, `unknown`).
3. **Không có sự cố**: `actualOperatingState !== 'fault'`.
4. **Không trùng lệnh**: Không có lệnh đang ở trạng thái `created`, `submitted`, `pending`, hoặc `accepted` cho thiết bị đó.
5. **Quyền điều khiển theo chế độ**:
   - `LOCAL`: Tủ điện giữ quyền tại chỗ, giao diện web **không** thể ghi đè.
   - `AUTO`: Khóa các thao tác thủ công (`START`, `STOP`, `SET_SPEED`), chỉ cho phép chuyển sang `REMOTE` nếu thiết bị trực tuyến.
   - `REMOTE`: Cho phép điều khiển từ xa theo giới hạn phần cứng.
6. **Khả năng phần cứng**: Quạt ON/OFF-only bị ẩn/vô hiệu hóa điều chỉnh tốc độ; quạt biến tần bị giới hạn trong `[minimumAllowedSpeed, maximumAllowedSpeed]`.
7. **Thông gió tối thiểu (`SIMULATED_MIN_VENTILATION_POLICY`)**: Không cho phép dừng quạt cuối cùng đang duy trì thông gió tối thiểu trong chuồng; nếu thiếu cấu hình chính sách cho chuồng, lệnh dừng bị khóa.

## 3. Điều khiển Nhóm (`GroupControlDialog`)

- Kiểm tra độc lập từng quạt được chọn trước khi gửi, phân tách rõ danh sách **Đủ điều kiện** và **Không đủ điều kiện**.
- Lệnh `GROUP_STOP` tính dồn số quạt còn chạy theo từng chuồng để không vi phạm mức thông gió tối thiểu.
- Hiển thị kết quả gửi lệnh cho từng thiết bị (hỗ trợ thành công một phần hoặc từ chối).
