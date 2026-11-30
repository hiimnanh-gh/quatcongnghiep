import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

const DASHBOARD_VIEWPORTS = [
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'small-mobile-360', width: 360, height: 800 },
];

const APP_ROUTES = [
  '/dashboard',
  '/barns',
  '/barns/BARN-A',
  '/fans',
  '/fans/FAN-B01',
  '/environment',
  '/automation',
  '/energy',
  '/alerts',
  '/history',
  '/settings',
  '/profile',
];

test.describe('Responsive Layout, Dark Mode & Visual Screenshots', () => {
  test('checks horizontal overflow across all major routes, viewports, and themes', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const monitor = attachRuntimeMonitors(page);

    // Check /login at mobile 360px
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
    const loginOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(loginOverflow, 'Horizontal overflow on /login at 360x800').toBe(false);

    await loginAsDemo(page, 'admin');

    // Dashboard screenshots at all 5 viewports (after TASK 25 density polish)
    for (const vp of DASHBOARD_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/dashboard');
      await expect(page.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Horizontal overflow on /dashboard at ${vp.name}`).toBe(false);

      await page.screenshot({
        path: `e2e/screenshots/dashboard-${vp.name}-light.png`,
        fullPage: false,
      });
    }

    // Check all 12 authenticated routes for horizontal overflow at mobile 390px and laptop 1366px
    for (const vp of [
      { name: 'laptop-1366', width: 1366, height: 768 },
      { name: 'mobile-390', width: 390, height: 844 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of APP_ROUTES) {
        await page.goto(route);
        await expect(page.getByRole('heading').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.name}`).toBe(false);
      }
    }

    // Mobile drawer navigation check at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Mở menu điều hướng' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    // Dark theme desktop screenshots
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/settings?section=appearance');
    await page.getByRole('radio', { name: /Tối/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeVisible();
    await page.screenshot({
      path: 'e2e/screenshots/dashboard-laptop-1366-dark.png',
      fullPage: false,
    });

    await page.goto('/barns/BARN-A');
    await expect(page.getByRole('heading', { name: /Chuồng A/i })).toBeVisible();
    await page.screenshot({
      path: 'e2e/screenshots/scada-laptop-1366-dark.png',
      fullPage: false,
    });

    monitor.assertClean();
  });
});
