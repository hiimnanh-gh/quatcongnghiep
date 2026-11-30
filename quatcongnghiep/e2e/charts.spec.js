import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

async function expectContinuousCurves(page) {
  await expect(page.locator('.recharts-wrapper').first()).toBeVisible();
  // Allow Recharts SVG paths to finish rendering
  await page.waitForTimeout(300);
  const paths = await page.locator('.recharts-line-curve').evaluateAll((els) =>
    els.map((el) => el.getAttribute('d') || '')
  );
  expect(paths.length).toBeGreaterThan(0);
  for (const d of paths) {
    const moveCommands = d.match(/M/g) || [];
    expect(moveCommands.length, `Expected continuous curve without gaps, got d="${d}"`).toBe(1);
  }
}

test.describe('Continuous Charts Verification Across Pages', () => {
  test('renders continuous charts without unexpected gaps in light and dark modes', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const monitor = attachRuntimeMonitors(page);
    await page.setViewportSize({ width: 1366, height: 768 });
    await loginAsDemo(page, 'admin');

    // 1. Dashboard charts
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeVisible();
    await expectContinuousCurves(page);
    await page.locator('.recharts-wrapper').first().scrollIntoViewIfNeeded();
    await page.screenshot({
      path: 'e2e/screenshots/charts-dashboard-light.png',
      fullPage: false,
    });

    // 2. Barn Detail -> Environment tab
    await page.goto('/barns/BARN-A');
    await expect(page.getByRole('heading', { name: /Chuồng A/i })).toBeVisible();
    await page.getByRole('tab', { name: /Môi trường/i }).click();
    await expectContinuousCurves(page);
    await page.screenshot({
      path: 'e2e/screenshots/charts-barn-env-light.png',
      fullPage: false,
    });

    // 3. Fan Detail -> Biểu đồ & Vận hành tab
    await page.goto('/fans/FAN-A01');
    await expect(page.getByRole('heading', { name: /Quạt hút A01/i })).toBeVisible();
    await page.getByRole('tab', { name: /Biểu đồ & Vận hành/i }).click();
    await expectContinuousCurves(page);
    await page.screenshot({
      path: 'e2e/screenshots/charts-fan-detail-light.png',
      fullPage: false,
    });

    // 4. Environment page
    await page.goto('/environment');
    await expect(page.getByRole('heading', { name: /Giám sát môi trường/i })).toBeVisible();
    await expectContinuousCurves(page);
    await page.locator('.recharts-wrapper').first().scrollIntoViewIfNeeded();
    await page.screenshot({
      path: 'e2e/screenshots/charts-environment-light.png',
      fullPage: false,
    });

    // 5. Energy page
    await page.goto('/energy');
    await expect(page.getByRole('heading', { name: /Giám sát điện năng/i })).toBeVisible();
    await expectContinuousCurves(page);
    await page.locator('.recharts-wrapper').first().scrollIntoViewIfNeeded();
    await page.screenshot({
      path: 'e2e/screenshots/charts-energy-light.png',
      fullPage: false,
    });

    // 6. Switch to Dark Mode and verify Environment & Energy charts
    await page.goto('/settings?section=appearance');
    await page.getByRole('radio', { name: /Tối/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.goto('/environment');
    await expectContinuousCurves(page);
    await page.locator('.recharts-wrapper').first().scrollIntoViewIfNeeded();
    await page.screenshot({
      path: 'e2e/screenshots/charts-environment-dark.png',
      fullPage: false,
    });

    await page.goto('/energy');
    await expectContinuousCurves(page);
    await page.locator('.recharts-wrapper').first().scrollIntoViewIfNeeded();
    await page.screenshot({
      path: 'e2e/screenshots/charts-energy-dark.png',
      fullPage: false,
    });

    monitor.assertClean();
  });
});
