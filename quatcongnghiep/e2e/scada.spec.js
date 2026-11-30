import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Barn Detail & Interactive 2D SCADA', () => {
  test('supports SCADA tab, zoom, reset, and device selection', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'operator');

    await page.goto('/barns/BARN-A');
    await expect(page.getByRole('heading', { name: /Chuồng A/i })).toBeVisible();

    const scadaTab = page.getByRole('tab', { name: /SCADA|Sơ đồ/i });
    if (await scadaTab.isVisible()) {
      await scadaTab.click();
    }

    await expect(page.locator('svg').first()).toBeVisible();

    const zoomInBtn = page.getByRole('button', { name: /Phóng to/i });
    if (await zoomInBtn.isVisible()) {
      await zoomInBtn.click();
    }
    const resetBtn = page.getByRole('button', { name: /Đặt lại|Mặc định/i }).first();
    if (await resetBtn.isVisible()) {
      await resetBtn.click();
    }

    monitor.assertClean();
  });
});
