import { expect, test } from '@playwright/test';
import { attachRuntimeMonitors, loginAsDemo } from './helpers/testUtils.js';

test.describe('Role-Based Permission Restrictions', () => {
  test('restricts Viewer from /automation and /settings routes', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'viewer');

    await page.goto('/automation');
    await expect(page.getByText(/403|Không có quyền/i).first()).toBeVisible();

    await page.goto('/settings');
    await expect(page.getByText(/403|Không có quyền/i).first()).toBeVisible();

    monitor.assertClean();
  });

  test('restricts Operator from /settings?section=users', async ({ page }) => {
    const monitor = attachRuntimeMonitors(page);
    await loginAsDemo(page, 'operator');

    await page.goto('/settings?section=users');
    await expect(page.getByText(/403|Không có quyền/i).first()).toBeVisible();

    monitor.assertClean();
  });
});
