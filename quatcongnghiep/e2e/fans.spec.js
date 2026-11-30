import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Fan Management & Simulated IoT Control', () => {
  test('adjusts variable-speed FAN-B01, verifies confirmed telemetry and cross-page sync, and enforces ON/OFF restrictions', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'operator');

    // ON/OFF only FAN-A03 disables speed control
    await page.goto('/fans/FAN-A03');
    await expect(page.getByRole('heading', { name: 'Quạt hút A03' })).toBeVisible();
    await expect(page.getByText(/Quạt này chỉ hỗ trợ Bật\/Tắt \(ON\/OFF\)/)).toBeVisible();

    // Variable-speed FAN-B01 speed adjustment, command confirmation, and telemetry update
    await page.goto('/fans/FAN-B01');
    await expect(page.getByRole('heading', { name: 'Quạt hút B01' })).toBeVisible();

    const speedInput = page.getByLabel('Nhập tốc độ phần trăm');
    await expect(speedInput).toBeEnabled();
    await speedInput.fill('75');
    await page.getByRole('button', { name: 'Áp dụng' }).click();

    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: /Xác nhận/i }).click();

    // Wait for confirmed command status and confirmed telemetry readout
    await expect(page.getByText(/Đã xác nhận thực thi|Đã xác nhận/i).first()).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('75%').first()).toBeVisible();

    // Cross-page synchronization check on /fans list
    await page.goto('/fans');
    await expect(page.getByRole('heading', { name: 'Quản lý quạt thông gió' })).toBeVisible();
    await expect(page.getByText('75%').first()).toBeVisible();

    // Invalid fanId
    await page.goto('/fans/FAN-INVALID');
    await expect(page.getByRole('heading', { name: 'Không tìm thấy thông tin quạt' })).toBeVisible();

    monitor.assertClean();
  });
});
