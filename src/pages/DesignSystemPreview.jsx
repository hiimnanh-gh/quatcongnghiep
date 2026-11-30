import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  PowerOff,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { ThemeSelector } from '@/components/common/theme/ThemeSelector';
import { ThemeToggle } from '@/components/common/theme/ThemeToggle';
import { AdvancedSharedShowcase } from '@/components/dev/advanced-showcase/AdvancedSharedShowcase';
import { SharedApplicationShowcase } from '@/components/dev/shared-showcase/SharedApplicationShowcase';
import { UIComponentShowcase } from '@/components/dev/ui-showcase/UIComponentShowcase';
import { THEME_LABELS } from '@/config/themeConfig';
import { useTheme } from '@/hooks/useTheme';

const BRAND_SWATCHES = [
  { label: 'Chính (Primary)', token: '--brand-primary' },
  { label: 'Hover', token: '--brand-primary-hover' },
  { label: 'Nhấn (Accent)', token: '--brand-accent' },
  { label: 'Nền nhẹ (Subtle)', token: '--brand-primary-subtle' },
];

const DEVICE_STATUSES = [
  { label: 'Đang chạy', code: 'RUNNING', varName: 'running', Icon: CheckCircle2 },
  { label: 'Đã dừng', code: 'STOPPED', varName: 'stopped', Icon: PowerOff },
  { label: 'Đang khởi động', code: 'STARTING', varName: 'starting', Icon: Activity },
  { label: 'Đang dừng', code: 'STOPPING', varName: 'stopping', Icon: Clock },
  { label: 'Cảnh báo', code: 'WARNING', varName: 'warning', Icon: AlertTriangle },
  { label: 'Lỗi thiết bị', code: 'FAULT', varName: 'fault', Icon: XCircle },
  { label: 'Mất kết nối', code: 'OFFLINE', varName: 'offline', Icon: WifiOff },
  { label: 'Chờ xác nhận', code: 'PENDING', varName: 'pending', Icon: Clock },
];

const METRIC_TOKENS = [
  { label: 'Nhiệt độ', value: '28.4 °C', token: '--metric-temperature' },
  { label: 'Độ ẩm', value: '68.5 %', token: '--metric-humidity' },
  { label: 'Lưu lượng gió', value: '14,200 m³/h', token: '--metric-airflow' },
  { label: 'Chất lượng không khí', value: '12 ppm', token: '--metric-air-quality' },
  { label: 'Điện năng', value: '4.85 kW', token: '--metric-energy' },
  { label: 'Áp suất', value: '18.2 Pa', token: '--metric-pressure' },
];

const SPACING_STEPS = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64];

/**
 * Development-only preview verifying global themes, design tokens, and typography.
 */
export function DesignSystemPreview() {
  const { theme, resolvedTheme } = useTheme();

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-5 lg:p-6">
      <header className="border-border-default bg-bg-surface flex flex-col gap-4 rounded-xl border p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-technical text-brand-primary text-xs font-semibold uppercase">
            Môi trường phát triển • Xem trước hệ thống thiết kế
          </p>
          <h1 className="text-display mt-2">
            Quản lý hệ thống quạt thông gió chuồng chăn nuôi thông minh.
          </h1>
          <p className="text-text-secondary mt-2 text-sm">
            Kiểm tra giao diện sáng/tối, bảng màu ngữ nghĩa, phông chữ Be Vietnam Pro và JetBrains
            Mono.
          </p>
        </div>
        <ThemeToggle className="shrink-0" />
      </header>

      <section className="border-border-default bg-bg-surface space-y-4 rounded-xl border p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-section-title">Quản lý giao diện toàn cục</h2>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="border-border-default bg-bg-muted rounded-md border px-2.5 py-1">
              Tùy chọn: <strong className="font-semibold">{THEME_LABELS[theme]}</strong>{' '}
              <span className="font-technical text-text-muted">({theme})</span>
            </span>
            <span className="border-border-default bg-bg-muted rounded-md border px-2.5 py-1">
              Đang áp dụng: <strong className="font-semibold">{THEME_LABELS[resolvedTheme]}</strong>{' '}
              <span className="font-technical text-text-muted">({resolvedTheme})</span>
            </span>
          </div>
        </div>
        <ThemeSelector />
        <div className="border-border-default flex flex-wrap gap-3 border-t pt-4">
          <button
            type="button"
            className="transition-interactive bg-brand-primary text-brand-primary-foreground hover:bg-brand-primary-hover h-10 rounded-lg px-4 text-sm font-semibold"
          >
            Nút chính (Primary)
          </button>
          <button
            type="button"
            className="transition-interactive border-border-strong bg-bg-surface text-text-primary hover:bg-bg-hover h-10 rounded-lg border px-4 text-sm font-medium"
          >
            Nút phụ (Secondary)
          </button>
        </div>
      </section>

      <section className="border-border-default bg-bg-surface space-y-4 rounded-xl border p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-section-title">Bảng màu thương hiệu & Hệ thống chữ</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {BRAND_SWATCHES.map((item) => (
            <div key={item.token} className="border-border-default rounded-lg border p-3">
              <div
                className="h-10 rounded-md border"
                style={{ backgroundColor: `var(${item.token})` }}
              />
              <p className="mt-2 text-xs font-semibold">{item.label}</p>
              <p className="font-technical text-text-muted text-xs">{item.token}</p>
            </div>
          ))}
        </div>
        <div className="border-border-default space-y-1.5 border-t pt-4">
          <p className="text-display">Display 32px — Chuồng A1</p>
          <p className="text-page-title">Page Title 24px — Giám sát thông gió</p>
          <p className="text-section-title">Section Title 18px — Trạng thái thiết bị</p>
          <p className="text-card-title">Card Title 16px — Quạt hút công nghiệp</p>
          <p className="text-kpi">1,420 RPM</p>
        </div>
      </section>

      <section className="border-border-default bg-bg-surface space-y-4 rounded-xl border p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-section-title">Trạng thái thiết bị & Chỉ số môi trường</h2>
        <div className="flex flex-wrap gap-3">
          {DEVICE_STATUSES.map(({ label, code, varName, Icon }) => (
            <span
              key={code}
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
              style={{
                backgroundColor: `var(--status-${varName}-bg)`,
                borderColor: `var(--status-${varName}-border)`,
                color: `var(--status-${varName}-fg)`,
              }}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
              <span className="font-technical opacity-80">{code}</span>
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 lg:grid-cols-6">
          {METRIC_TOKENS.map((metric) => (
            <div
              key={metric.token}
              className="border-border-default bg-bg-elevated rounded-lg border p-3"
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: `var(${metric.token})` }}
              />
              <p className="text-text-secondary mt-1 text-xs">{metric.label}</p>
              <p className="font-technical mt-1 text-base font-semibold">{metric.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-border-default bg-bg-surface grid gap-6 rounded-xl border p-6 shadow-[var(--shadow-card)] md:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-card-title">Thang khoảng cách (4px / 8px)</h3>
          {SPACING_STEPS.map((px) => (
            <div key={px} className="flex items-center gap-3 text-xs">
              <span className="font-technical w-10">{px}px</span>
              <div className="bg-brand-primary h-2 rounded-sm" style={{ width: `${px}px` }} />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <h3 className="text-card-title">Bề mặt & Độ nổi (Surfaces & Shadows)</h3>
          {['--shadow-sm', '--shadow-card', '--shadow-dropdown', '--shadow-dialog'].map((s) => (
            <div
              key={s}
              className="border-border-default bg-bg-elevated rounded-lg border p-2.5 text-xs"
              style={{ boxShadow: `var(${s})` }}
            >
              <span className="font-technical">{s}</span>
            </div>
          ))}
        </div>
      </section>

      <UIComponentShowcase />
      <SharedApplicationShowcase />
      <AdvancedSharedShowcase />
    </main>
  );
}
