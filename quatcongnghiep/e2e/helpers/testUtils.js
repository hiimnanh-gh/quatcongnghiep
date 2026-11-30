import { expect } from '@playwright/test';

/**
 * Attach console & pageerror listeners to detect uncaught runtime errors.
 */
export function attachRuntimeMonitors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err?.message || String(err));
  });

  page.on('requestfailed', (req) => {
    const reason = req.failure()?.errorText || 'failed';
    if (reason === 'net::ERR_ABORTED') return;
    failedRequests.push(`${req.method()} ${req.url()} (${reason})`);
  });

  page.on('response', (res) => {
    if (res.status() >= 400) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    consoleErrors,
    pageErrors,
    failedRequests,
    assertClean() {
      expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
      expect(failedRequests, `Failed requests: ${failedRequests.join(' | ')}`).toEqual([]);
    },
  };
}

/**
 * Sign in via the /login Demo quick-login buttons or credentials.
 * @param {import('@playwright/test').Page} page
 * @param {'admin'|'operator'|'viewer'} [role]
 */
export async function loginAsDemo(page, role = 'admin') {
  await page.goto('/login');
  const buttonNameMap = {
    admin: /Quản trị viên/i,
    operator: /Vận hành viên/i,
    viewer: /Người giám sát/i,
  };
  await page.getByRole('button', { name: buttonNameMap[role] }).click();
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.waitForURL(/\/dashboard/);
  await expect(page.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeVisible();
}
