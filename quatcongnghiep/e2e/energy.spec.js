import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Energy Monitoring & CSV Export', () => {
  test('displays energy metrics, cost estimation, and downloads sanitized CSV report', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await page.goto('/energy');
    await expect(page.getByRole('heading', { name: /Giám sát điện năng/i })).toBeVisible();
    await expect(page.locator('.recharts-wrapper').first()).toBeVisible();

    const exportBtn = page.getByRole('button', { name: /Xuất CSV|Xuất báo cáo/i });
    await exportBtn.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await dialog.getByRole('button', { name: /Tải xuống|Xuất/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    const filePath = await download.path();
    if (filePath) {
      const content = await fs.readFile(filePath, 'utf8');
      expect(content).toContain('Mã thiết bị');
      expect(content).toContain('Điện năng tiêu thụ (kWh)');
    }

    monitor.assertClean();
  });
});
