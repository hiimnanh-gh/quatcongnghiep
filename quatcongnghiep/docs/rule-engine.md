# Kiến trúc Rule Engine & Bộ mô phỏng tất định

## 1. Bộ đánh giá thuần JavaScript (`ruleEvaluator.js`)

- `evaluateRule` và `evaluateRuleSet` là các hàm thuần (pure functions), độc lập hoàn toàn với React và không dùng `eval()` hay timer nền.
- **Đầu vào**: Cấu hình quy tắc, dữ liệu cảm biến kèm `quality` & `connectionStatus`, trạng thái đánh giá trước đó (`previousState`), thời gian mô phỏng, danh sách quạt kèm `capabilities`, `operationMode`, và `SIMULATED_MIN_VENTILATION_POLICY`.
- **Xử lý chất lượng dữ liệu**: Khi cảm biến ở trạng thái `stale`, `invalid`, `missing` hoặc `offline`, điều kiện được đánh dấu `unknown` (không coi là `false`) và giữ nguyên trạng thái trước đó — tuyệt đối không tự động dừng quạt khi mất cảm biến.
- **Hysteresis**:
  - Ngưỡng trên (`gt`, `gte`): kích hoạt khi `value >= threshold`, chỉ nhả khi `value < threshold - hysteresis`.
  - Ngưỡng dưới (`lt`, `lte`): kích hoạt khi `value <= threshold`, chỉ nhả khi `value > threshold + hysteresis`.
- **Độ ổn định**: Hỗ trợ `activationDelaySeconds`, `deactivationDelaySeconds`, `minRunningSeconds`, `minStoppedSeconds`, `cooldownSeconds`, và phân giải ưu tiên (`priority` cao hơn thắng khi cùng tác động vào một quạt).

## 2. Phát hiện xung đột (`conflictDetector.js`)

Phân loại rõ lỗi mức `blocking` (chặn kích hoạt quy tắc/cấp độ) và `warning` (cảnh báo):
- Đơn vị đo không khớp loại cảm biến, khoảng `between` không hợp lệ.
- Thiếu cảm biến hỗ trợ trong chuồng.
- Đặt tốc độ (%) cho quạt chỉ hỗ trợ `ON/OFF` hoặc vượt dải `[minimumAllowedSpeed, maximumAllowedSpeed]`.
- Trùng khung giờ lịch vận hành (kể cả lịch chạy xuyên qua nửa đêm `22:00–05:00`).
- Xung đột độ ưu tiên mơ hồ (cùng mức ưu tiên nhưng hành động trái ngược trên cùng quạt).
- Vi phạm chính sách thông gió tối thiểu.

## 3. Bộ mô phỏng Dry-Run (`RuleSimulator`)

- Chỉ xem trước kết quả đánh giá và dòng thời gian tất định (`runDeterministicTimelineSimulation`).
- Tuyệt đối không ghi đè hoặc làm thay đổi `fanTelemetry` hay lịch sử thực thi thật.
