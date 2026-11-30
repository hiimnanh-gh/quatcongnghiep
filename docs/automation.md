# Tự động hóa thông gió (`/automation`)

> **Trạng thái**: Hoàn thành (TASK 18 — chế độ mô phỏng & kiểm thử dry-run)

## 1. Tổng quan

Trang `/automation` cung cấp giao diện quản lý quy tắc tự động `NẾU–THÌ`, cấp độ thông gió, lịch vận hành theo ngày/tuần, phát hiện xung đột cấu hình, bộ mô phỏng kiểm thử (dry-run) và lịch sử thực thi mô phỏng.

## 2. Kiến trúc mô-đun (`src/features/automation/`)

- **Trang**: `pages/AutomationPage.jsx`
- **Thành phần chính**:
  - `AutomationHeader.jsx`, `AutomationSummaryCards.jsx`, `AutomationTabs.jsx` (đồng bộ `tab` với URL).
  - **Quy tắc (`components/rules/`)**: `RuleList.jsx`, `RuleCard.jsx`, `RuleTable.jsx`, `RuleBuilder.jsx`, `RuleForm.jsx`, `RuleConditionBuilder.jsx`, `RuleActionBuilder.jsx`, `RulePriorityField.jsx`, `RuleSafetySettings.jsx`, `CreateRuleDialog.jsx`, `EditRuleDialog.jsx`, `RuleConflictNotice.jsx`.
  - **Cấp độ thông gió (`components/stages/`)**: `VentilationStageList.jsx`, `VentilationStageCard.jsx`, `VentilationStageEditor.jsx`, `VentilationStageChart.jsx`.
  - **Lịch vận hành (`components/schedules/`)**: `ScheduleList.jsx`, `ScheduleForm.jsx`, `ScheduleCalendar.jsx`.
  - **Kiểm thử (`components/simulation/`)**: `RuleSimulator.jsx`, `SimulationInputs.jsx`, `SimulationResult.jsx`, `SimulationTimeline.jsx`.
  - **Lịch sử (`components/history/`)**: `AutomationExecutionHistory.jsx`, `AutomationExecutionDetail.jsx`.
- **Hooks (`hooks/`)**: `useAutomationRules.js`, `useAutomationMutations.js`, `useVentilationStages.js`, `useSchedules.js`, `useRuleSimulation.js`, `useAutomationHistory.js`.

## 3. Phân quyền & Giới hạn mô phỏng

- Chỉ `ADMIN` và `OPERATOR` (có quyền `PERMISSIONS.MANAGE_AUTOMATION`) mới được tạo, sửa, bật/tắt hoặc xóa cấu hình mô phỏng. Quyền được kiểm tra cả ở giao diện và ở `automationMockService`.
- Không tự động chạy timer nền trên trình duyệt; không gửi lệnh trực tiếp tới PLC/ESP32/MQTT thật.
