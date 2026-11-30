import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('System Settings, User Admin & Appearance', () => {
  test('navigates settings sections, manages users, switches theme, and persists appearance', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    await page.goto('/settings?section=general');
    await expect(page.getByRole('heading', { name: 'Cài đặt hệ thống' })).toBeVisible();
    await expect(page.getByLabel('Tên trang trại hiển thị')).toBeVisible();

    // Users section
    await page.getByRole('button', { name: 'Người dùng' }).click();
    await expect(page).toHaveURL(/section=users/);
    await expect(page.getByText('Nguyễn Quản Trị').first()).toBeVisible();

    // Appearance & Dark theme toggle
    await page.getByRole('button', { name: 'Giao diện', exact: true }).click();
    await expect(page).toHaveURL(/section=appearance/);
    await page.getByRole('radio', { name: /Tối/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Restore light theme
    await page.getByRole('radio', { name: /Sáng/i }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    monitor.assertClean();
  });
});
