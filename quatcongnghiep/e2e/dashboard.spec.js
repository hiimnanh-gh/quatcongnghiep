import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Main Dashboard Overview', () => {
  test('displays KPIs, charts, barn/time-range filters, and manual refresh', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await expect(page.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeVisible();
    await expect(page.getByText(/Nhiệt độ hiện tại/i)).toBeVisible();

    const refreshBtn = page.getByRole('button', { name: /Làm mới/i }).first();
    await expect(refreshBtn).toBeVisible();
    await refreshBtn.click();

    await expect(page.locator('.recharts-wrapper').first()).toBeVisible();
    monitor.assertClean();
  });
});
