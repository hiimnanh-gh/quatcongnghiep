# Giám sát môi trường & Quản lý cảm biến (`/environment`)

> **Trạng thái**: Hoàn thành (TASK 17 — chỉ đọc / chế độ mô phỏng)

## 1. Tổng quan

Trang `/environment` cung cấp cái nhìn toàn diện về vi khí hậu chuồng nuôi và sức khỏe hệ thống cảm biến theo trang trại hoặc từng chuồng nuôi riêng biệt. Toàn bộ giao diện chỉ đọc (read-only), không thực hiện hiệu chuẩn vật lý, cấp phát phần cứng, hay chỉnh sửa ngưỡng tự động hóa.

## 2. Kiến trúc mô-đun (`src/features/environment/`)

- **Trang**: `pages/EnvironmentPage.jsx`
- **Thành phần giao diện (`components/`)**:
  - `EnvironmentHeader.jsx` — Tiêu đề, trang trại đang chọn, huy hiệu chế độ mô phỏng, `LastUpdated`, nút làm mới thủ công.
  - `EnvironmentFilters.jsx` — Bộ lọc đồng bộ URL (`barnId`, `type`, `quality`, `connection`, `q`, `sort`, `view`).
  - `EnvironmentMetricGrid.jsx` & `EnvironmentMetricCard.jsx` — Thẻ KPI cho 6 thông số môi trường (Nhiệt độ & Độ ẩm là chỉ số chính MVP; NH₃, CO₂, Tốc độ gió, Chênh áp là tùy chọn theo cảm biến hiện có).
  - `EnvironmentThresholdIndicator.jsx` — Hiển thị ngưỡng cấu hình theo chuồng/vật nuôi/giai đoạn sinh trưởng (hoặc `"Chưa cấu hình ngưỡng"`).
  - `EnvironmentTrendChart.jsx` — Biểu đồ chuỗi thời gian theo một đơn vị đo duy nhất, hỗ trợ 24 giờ / 7 ngày / 30 ngày / Tùy chọn ngày, đường tham chiếu ngưỡng, và thống kê Min / TB / Max.
  - `EnvironmentComparisonChart.jsx` — Biểu đồ so sánh giữa các chuồng theo từng thông số tương thích, độ sẵn sàng cảm biến, hoặc số cảnh báo đang mở.
  - `SensorAvailabilitySummary.jsx` — Tổng quan kết nối, chất lượng dữ liệu và số cảm biến cần hiệu chuẩn.
  - `SensorGrid.jsx`, `SensorCard.jsx`, `SensorTable.jsx`, `SensorTableColumns.jsx`, `SensorHealthIndicator.jsx` — Danh sách cảm biến dạng lưới và dạng bảng phân trang.
  - `SensorDetailPanel.jsx` & `SensorHistoryChart.jsx` — Ngăn kéo / bảng chi tiết cảm biến tái sử dụng chung với giao diện SCADA (`ScadaDevicePanel.jsx`).
  - `EnvironmentRecentAlerts.jsx` — Danh sách cảnh báo môi trường và cảm biến liên kết tới `/alerts/:alertId`.
- **Hooks (`hooks/`)**: `useEnvironmentOverview.js`, `useEnvironmentFilters.js`, `useEnvironmentMetrics.js`, `useSensorDetail.js`, `useSensors.js`, `useSensorReadings.js`, `useSensorHistory.js`.
- **Tiện ích (`utils/`)**: `measurementQuality.js`, `sensorFormatters.js`, `environmentSelectors.js`.

## 3. Quy tắc chất lượng đo & ngưỡng cấu hình

1. **Không đánh đồng kết nối và giá trị hợp lệ**: Cảm biến `ONLINE` nhưng có `quality: "invalid"` (ví dụ `-999`) vẫn bị loại khỏi giá trị hiện tại.
2. **Không thay thế âm thầm bằng dữ liệu cũ**: Khi cảm biến ở trạng thái `STALE` hoặc `OFFLINE`, giá trị hiện tại hiển thị `—`; giá trị cũ cuối cùng (nếu có) chỉ hiển thị kèm nhãn `"Giá trị cũ cuối"` và thời gian ghi nhận.
3. **Không gộp trục đơn vị không tương thích**: Nhiệt độ (`°C`), độ ẩm (`%`), khí độc (`ppm`), tốc độ gió (`m/s`), chênh áp (`Pa`) luôn được vẽ trên biểu đồ/trục riêng biệt.
4. **Ngưỡng phụ thuộc chính sách chuồng**: Ngưỡng được đọc từ cấu hình mô phỏng theo từng chuồng, loại vật nuôi và giai đoạn sinh trưởng (`environmentThresholds`), không dùng ngưỡng an toàn chung cố định. Khi chưa có cấu hình, giao diện hiển thị `"Chưa cấu hình ngưỡng"`.
