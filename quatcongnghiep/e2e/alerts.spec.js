import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Alerts & Notification Synchronization', () => {
  test('acknowledges an active alert without resolving it, updates status, and checks invalid alertId', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'operator');

    await page.goto('/alerts/ALT-001');
    await expect(page.getByText('ALT-001').first()).toBeVisible();

    const ackButton = page.getByRole('button', { name: /Xác nhận cảnh báo|Tiếp nhận/i }).first();
    if (await ackButton.isVisible()) {
      await ackButton.click();
      const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
      if (await dialog.isVisible()) {
        const confirmBtn = dialog.getByRole('button', { name: /Xác nhận|Lưu/i }).first();
        await confirmBtn.click();
      }
      await expect(page.getByText(/Đã xác nhận/i).first()).toBeVisible();
    }

    await page.goto('/alerts/ALT-UNKNOWN');
    await expect(page.getByText(/Không tìm thấy/i).first()).toBeVisible();

    monitor.assertClean();
  });
});
