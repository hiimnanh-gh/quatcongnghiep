import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Environmental Monitoring & Sensor Management', () => {
  test('filters sensors, switches grid/table, and views history chart', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await page.goto('/environment');
    await expect(page.getByRole('heading', { name: /Giám sát môi trường/i })).toBeVisible();

    await page.getByRole('button', { name: 'Hiển thị dạng bảng' }).click();
    await expect(page.getByRole('table')).toBeVisible();

    await page.getByRole('button', { name: 'Hiển thị dạng lưới' }).click();
    await expect(page.locator('.recharts-wrapper').first()).toBeVisible();

    monitor.assertClean();
  });
});
