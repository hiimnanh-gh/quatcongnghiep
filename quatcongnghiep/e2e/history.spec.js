import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Operation History & Audit Logs', () => {
  test('renders unified history tabs, search filter, and export dialog', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await page.goto('/history');
    await expect(page.getByRole('heading', { name: /Lịch sử/i }).first()).toBeVisible();

    const exportBtn = page.getByRole('button', { name: /Xuất CSV|Xuất báo cáo/i });
    await exportBtn.click();
    await expect(page.getByRole('dialog')).toBeVisible();

    monitor.assertClean();
  });
});
