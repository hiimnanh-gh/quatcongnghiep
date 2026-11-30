# Giám sát điện năng & Chi phí tiêu thụ (`/energy`)

> **Trạng thái**: Hoàn thành (TASK 19 — phân tích chỉ đọc / chế độ mô phỏng)

## 1. Tổng quan

Trang `/energy` cung cấp phân tích công suất điện tức thời (`kW`), sản lượng điện năng tích lũy (`kWh`), ước tính chi phí điện (`VND`), độ phủ đo lường của thiết bị, và xuất báo cáo CSV tiếng Việt (UTF-8).

## 2. Kiến trúc mô-đun (`src/features/energy/`)

- **Trang**: `pages/EnergyPage.jsx`
- **Thành phần (`components/`)**: `EnergyHeader.jsx`, `EnergyFilters.jsx`, `EnergySummaryCards.jsx`, `EnergyDataAvailability.jsx`, `PowerTrendChart.jsx`, `EnergyConsumptionChart.jsx`, `BarnEnergyComparison.jsx`, `FanEnergyComparison.jsx`, `EnergyDistributionChart.jsx`, `EnergyCostEstimator.jsx`, `ElectricityTariffForm.jsx`, `EnergyEfficiencyOverview.jsx`, `EnergyDeviceTable.jsx`, `EnergyTableColumns.jsx`, `EnergyExportDialog.jsx`.
- **Hooks (`hooks/`)**: `useEnergyOverview.js`, `useEnergyHistory.js`, `useEnergyFilters.js`, `useEnergyMetrics.js`, `useElectricityTariff.js`.
- **Tiện ích (`utils/`)**: `energyCalculations.js`, `energyAggregations.js`, `electricityCost.js`, `energyFormatters.js`, `energyExport.js`.

## 3. Phân quyền & Giới hạn

- Người dùng có quyền `EXPORT_REPORTS` có thể xuất báo cáo CSV (đã chống formula injection `=`, `+`, `-`, `@`).
- Chỉ người dùng có quyền quản trị/vận hành (`MANAGE_DEVICES` hoặc `MANAGE_AUTOMATION`) mới được thay đổi đơn giá minh họa.
- Giao diện chỉ đọc: không điều khiển quạt từ trang điện năng và không tự động đề xuất tắt quạt làm ảnh hưởng thông gió tối thiểu.
