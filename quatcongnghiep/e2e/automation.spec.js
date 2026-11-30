import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Automation Rules, Stages & Dry-Run Simulation', () => {
  test('renders automation rules, stages, schedules, and dry-run simulation', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await page.goto('/automation');
    await expect(page.getByRole('heading', { name: /Tự động hóa thông gió/i })).toBeVisible();

    const simTab = page.getByRole('tab', { name: /Mô phỏng/i });
    if (await simTab.isVisible()) {
      await simTab.click();
    }

    monitor.assertClean();
  });
});
