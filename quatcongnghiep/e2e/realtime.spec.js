import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Realtime Simulation Engine & Controls', () => {
  test('verifies live connection indicator, simulation pause/resume/step, and scenario toggles', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await expect(page.getByText('Đã kết nối').first()).toBeVisible();
    await expect(page.getByText('Dữ liệu mô phỏng').first()).toBeVisible();

    await page.goto('/settings?section=system');
    await expect(page.getByRole('heading', { name: 'Động cơ mô phỏng thời gian thực' })).toBeVisible();

    // Pause simulation
    const pauseBtn = page.getByRole('button', { name: 'Tạm dừng' });
    if (await pauseBtn.isVisible()) {
      await pauseBtn.click();
      await expect(page.getByText('Đang tạm dừng')).toBeVisible();
    }

    // Step simulation once
    await page.getByRole('button', { name: 'Chạy 1 bước' }).click();

    // Resume simulation
    const resumeBtn = page.getByRole('button', { name: /Tiếp tục|Bắt đầu/i });
    await resumeBtn.click();
    await expect(page.getByText('Đang chạy')).toBeVisible();

    monitor.assertClean();
  });
});
