# AgriVent IoT — Smart Livestock Barn Ventilation Platform (Frontend)

Nền tảng giám sát và điều khiển hệ thống thông gió chuồng trại chăn nuôi thông minh, xây dựng bằng **ReactJS (JavaScript ES6+ / JSX)** và **Vite**.

## Yêu cầu môi trường

- Node.js `>= 20`
- npm `>= 10`

## Cài đặt và chạy dự án

```bash
cd quatcongnghiep
npm install
cp .env.example .env
npm run dev
```

## Scripts chính

- `npm run dev` — Chạy máy chủ phát triển Vite
- `npm run build` — Đóng gói production
- `npm run preview` — Xem trước bản build production
- `npm run lint` — Kiểm tra ESLint
- `npm run format` — Định dạng mã nguồn bằng Prettier
- `npm run test` — Chạy kiểm thử đơn vị với Vitest

## Biến môi trường (`.env.example`)

- `VITE_APP_NAME`: Tên hiển thị ứng dụng (`AgriVent IoT`)
- `VITE_APP_ENV`: Môi trường (`development` | `staging` | `production`)
- `VITE_API_BASE_URL`: Đường dẫn REST API
- `VITE_WS_URL`: Đường dẫn WebSocket telemetry
- `VITE_USE_MOCK_DATA`: Bật/tắt chế độ dữ liệu mô phỏng (`true` mặc định khi phát triển)

## Tài khoản thử nghiệm (Chế độ dữ liệu mô phỏng)

Khi `VITE_USE_MOCK_DATA=true`, có thể chọn nhanh tài khoản trên màn hình đăng nhập hoặc nhập:

- **Quản trị viên (`admin`)**: `admin.demo@agrivent.local` (hoặc `admin`) / `AgriVent@2026`
- **Vận hành viên (`operator`)**: `operator.demo@agrivent.local` (hoặc `operator`) / `AgriVent@2026`
- **Người giám sát (`viewer`)**: `viewer.demo@agrivent.local` (hoặc `viewer`) / `AgriVent@2026`

> Lưu ý: Xác thực mô phỏng chỉ phục vụ phát triển giao diện và tự động bị vô hiệu hóa khi `VITE_USE_MOCK_DATA=false`.

## Tài liệu kiến trúc

- [docs/architecture.md](docs/architecture.md)
- [docs/design-system.md](docs/design-system.md)
- [docs/ui-components.md](docs/ui-components.md)
- [docs/shared-components.md](docs/shared-components.md)
- [docs/data-models.md](docs/data-models.md)
- [docs/mock-data.md](docs/mock-data.md)
- [docs/service-layer.md](docs/service-layer.md)
- [docs/state-management.md](docs/state-management.md)
- [docs/foundation-checklist.md](docs/foundation-checklist.md)
