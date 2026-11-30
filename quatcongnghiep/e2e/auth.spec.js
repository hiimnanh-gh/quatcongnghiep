import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Authentication & Session Lifecycle', () => {
  test('shows error on invalid credentials, logs in as Admin, restores session on reload, and logs out', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);

    await page.goto('/login');
    await page.locator('#login-identifier').fill('wrong@agrivent.local');
    await page.locator('#login-password').fill('wrongpass');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await loginAsDemo(page, 'admin');
    await expect(page.getByText('Dữ liệu mô phỏng').first()).toBeVisible();

    // Session restoration on browser refresh
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeVisible();

    // Logout flow
    await page.getByRole('button', { name: 'Menu tài khoản' }).click();
    await page.getByRole('menuitem', { name: /Đăng xuất/i }).click();
    await page.waitForURL(/\/login/);

    monitor.assertClean();
  });

  test('renders forgot-password page', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await page.goto('/forgot-password');
    await expect(page.getByRole('heading', { name: /Quên mật khẩu|Khôi phục/i })).toBeVisible();
    monitor.assertClean();
  });
});
