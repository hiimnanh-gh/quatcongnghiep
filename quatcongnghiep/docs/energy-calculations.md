# Phương pháp tính toán công suất & điện năng

## 1. Tách biệt Công suất (`kW`) và Điện năng (`kWh`)

- **Công suất tức thời (`W` / `kW`)**: Phản ánh tải điện tại thời điểm lấy mẫu. Không bao giờ nhân công suất tức thời hiện tại với một khoảng thời gian tùy ý để trình bày như điện năng đo được.
- **Điện năng tích lũy (`Wh` / `kWh`)**: Ưu tiên đọc từ chỉ số công tơ xác nhận (`energyReadings`).
- **Không gộp trục đơn vị**: Biểu đồ `PowerTrendChart` (`kW`) và `EnergyConsumptionChart` (`kWh`) luôn tách riêng trục và biểu đồ.

## 2. Tích phân số theo dấu thời gian & Xử lý bất thường

- **Tích phân hình thang (`integratePowerToEnergyKwh`)**: Khi cần ước tính `kWh` từ các mẫu công suất `kW`, sử dụng công thức `(P_1 + P_2) / 2 × Δt (giờ)`. Các khoảng trống thiếu dữ liệu lớn hơn `maxGapHours` (mặc định `2 giờ`) được bỏ qua và ghi nhận `skippedGapsCount`, không nội suy giả tạo.
- **Reset công tơ (`calculateMeteredEnergyWithResets`)**: Khi giá trị công tơ mới nhỏ hơn giá trị trước đó, hệ thống nhận diện sự kiện reset và cộng dồn phần chênh lệch sau reset.
- **Chống đếm trùng (`buildEnergyDeviceItems`)**: Chỉ tổng hợp bản ghi cấp quạt (`fanId !== null`) cho bảng thiết bị, không cộng dồn với công tơ tổng cấp gateway (`fanId === null`).
- **Thiết bị không hỗ trợ / ngoại tuyến**: Hiển thị `—` (hoặc `N/A` khi xuất CSV), tuyệt đối không tính là `0 kW`.

## 3. Ước tính chi phí (`electricityCost.js`)

- Mọi đơn giá mặc định (`2.200 ₫/kWh` hoặc biểu giá giờ cao/bình thường/thấp điểm) đều là **giá minh họa** và luôn kèm thông báo `"Chi phí ước tính, không phải hóa đơn điện thực tế."`.
