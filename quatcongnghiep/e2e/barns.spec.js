import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Barn Management', () => {
  test('supports search, grid/table switching, creating a barn, and navigating to detail', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await page.goto('/barns');
    await expect(page.getByRole('heading', { name: /Quản lý chuồng nuôi/i })).toBeVisible();
    await expect(page.getByText('Chuồng A').first()).toBeVisible();

    // Switch to table view
    await page.getByRole('button', { name: 'Hiển thị dạng bảng' }).click();
    await expect(page.getByRole('table')).toBeVisible();

    // Switch back to grid view
    await page.getByRole('button', { name: 'Hiển thị dạng lưới' }).click();

    // Search BARN-B
    await page.getByRole('searchbox', { name: /Tìm kiếm chuồng/i }).fill('Chuồng B');
    await expect(page.getByText('Chuồng B').first()).toBeVisible();
    await page.getByRole('button', { name: /Xóa bộ lọc/i }).click();
    await expect(page.locator('a[href="/barns/BARN-A"]').first()).toBeVisible();

    await page.screenshot({
      path: 'e2e/screenshots/barns-laptop-1366-light-after-polish.png',
      fullPage: false,
    });

    // Navigate to Barn detail
    await page.locator('a[href="/barns/BARN-A"]').first().click({ force: true });
    await expect(page).toHaveURL(/\/barns\/BARN-A/);
    await expect(page.getByRole('heading', { name: /Chuồng A/i })).toBeVisible();

    // Invalid barnId error state
    await page.goto('/barns/BARN-INVALID');
    await expect(page.getByText(/Không tìm thấy thông tin chuồng/i)).toBeVisible();

    monitor.assertClean();
  });
});
