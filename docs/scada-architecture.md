# AgriVent IoT — Kiến trúc Sơ đồ SCADA 2D Chuồng nuôi

## 1. Mục tiêu thiết kế

Sơ đồ SCADA 2D tại trang chi tiết chuồng nuôi (`BarnDetailPage`) cung cấp giao diện giám sát trực quan theo thời gian thực (hoặc dữ liệu mô phỏng) bằng **native SVG + React**, tách biệt hoàn toàn tọa độ bố trí vật lý khỏi component trình bày.

## 2. Cấu trúc module (`src/features/barns/`)

- **Hooks**:
  - `useBarnDetailData`: Tổng hợp dữ liệu chuồng, layout, quạt, telemetry, cảm biến, readings, gateway, cảnh báo, điện năng và nhật ký (tải lười khi mở tab `Lịch sử`).
  - `useBarnScada`: Kết hợp tọa độ từ `barnService.getBarnLayout(barnId)` với telemetry và readings mới nhất.
  - `useScadaViewport`: Quản lý mức thu phóng (`0.6x`–`2.4x`), kéo thả (`pan`), toàn màn hình (`fullscreen`) và bật/tắt lớp hiển thị (`Luồng gió`, `Nhãn cảm biến`, `Mã thiết bị`).
  - `useSelectedDevice`: Quản lý thiết bị đang chọn (`fan` hoặc `sensor`).
- **SVG Components (`components/scada/`)**:
  - `ScadaCanvas`: Khung SVG `viewBox` đáp ứng đa kích thước, hỗ trợ chuột, chạm và danh sách nút chọn nhanh bên ngoài SVG cho bàn phím/mobile.
  - `ScadaLivestockZone`: Vẽ tường bao, ô nuôi (`pens`) và lối đi kỹ thuật (`corridors`).
  - `ScadaAirInlet`: Vẽ cửa lấy gió (`intakes`).
  - `ScadaAirflow`: Vẽ mũi tên hướng gió **minh họa theo sơ đồ (mô phỏng)**, không phải kết quả mô phỏng CFD vật lý.
  - `ScadaFan`: Quạt hút SVG sử dụng màu sắc ngữ nghĩa theo trạng thái xác nhận. Chỉ xoay cánh khi `connectionStatus === 'online'`, `actualOperatingState === 'running'` và người dùng không bật `prefers-reduced-motion`.
  - `ScadaSensor`: Cảm biến SVG hiển thị giá trị, đơn vị kỹ thuật và chất lượng đo (`valid`, `stale`, `invalid`, `missing`), không quy đổi giá trị thiếu về `0`.
  - `ScadaDevicePanel`: Bảng thông số **chỉ đọc** (side panel trên desktop, `Sheet` trên mobile/tablet).

## 3. Nguyên tắc an toàn & Dữ liệu

- Không suy diễn trạng thái vận hành vật lý từ giá trị lệnh yêu cầu (`requestedSpeed`, `requestedMode`).
- Không hiển thị nút điều khiển đóng/ngắt hoặc thay đổi tốc độ quạt trong giai đoạn TASK 15.
- Tôn trọng `prefers-reduced-motion` ở cả CSS (`globals.css`) và logic render (`ScadaFan`).
