# Nhật ký kiểm toán hệ thống (Audit Logs)

## 1. Phạm vi ghi nhận

- Đăng nhập / đăng xuất, thay đổi thông tin chuồng nuôi, cập nhật quy tắc tự động hóa, xác nhận cảnh báo, thay đổi cài đặt và các lệnh điều khiển đã xác nhận.
- Mỗi bản ghi lưu: mã sự kiện, tác nhân, hành động, đối tượng, mô tả, kết quả, giá trị trước/sau (nếu có), và liên kết lệnh/cảnh báo.

## 2. Bảo mật & Tính toàn vẹn

- Tuyệt đối loại bỏ mật khẩu, token và thông tin xác thực nhạy cảm khỏi nhật ký và tệp xuất CSV.
- Giao diện chỉ đọc (read-only), không có chức năng xóa hoặc sửa nhật ký; trong môi trường thực tế, tính toàn vẹn của nhật ký kiểm toán phải được bảo đảm bởi backend.

