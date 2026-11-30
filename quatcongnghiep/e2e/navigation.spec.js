import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Application Navigation & Error Routes', () => {
  test('navigates all Sidebar links, supports back/forward/refresh, and renders 404/403', async ({
    page,
  }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'admin');

    const routes = [
      { linkName: /Chuồng nuôi/i, url: /\/barns$/ },
      { linkName: /Điều khiển quạt/i, url: /\/fans$/ },
      { linkName: /Môi trường/i, url: /\/environment$/ },
      { linkName: /Tự động hóa/i, url: /\/automation$/ },
      { linkName: /Điện năng/i, url: /\/energy$/ },
      { linkName: /Cảnh báo/i, url: /\/alerts$/ },
      { linkName: /Lịch sử/i, url: /\/history$/ },
      { linkName: /Cài đặt/i, url: /\/settings/ },
    ];

    for (const item of routes) {
      await page.getByRole('link', { name: item.linkName }).first().click();
      await expect(page).toHaveURL(item.url);
      await expect(page.getByRole('heading').first()).toBeVisible();
    }

    // Back & forward navigation
    await page.goBack();
    await expect(page).toHaveURL(/\/history$/);
    await expect(page.getByRole('heading').first()).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/settings/);
    await expect(page.getByRole('heading', { name: 'Cài đặt hệ thống' })).toBeVisible();

    // Direct URL refresh
    await page.reload();
    await expect(page).toHaveURL(/\/settings/);

    // Profile route
    await page.goto('/profile');
    await expect(page.getByText('admin.demo@agrivent.local')).toBeVisible();

    // 403 & 404 error routes
    await page.goto('/403');
    await expect(page.getByText(/403|Không có quyền/i).first()).toBeVisible();

    await page.goto('/route-does-not-exist-xyz');
    await expect(page.getByText(/404|Không tìm thấy trang/i).first()).toBeVisible();

    monitor.assertClean();
  });
});
