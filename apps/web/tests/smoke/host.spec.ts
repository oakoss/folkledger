import { expect, test, type Page } from '@playwright/test';

const port = Number(process.env.FOLKLEDGER_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error('Set FOLKLEDGER_PORT for the loopback server.');
const url = 'http://127.0.0.1:' + port + '/';

async function checkPage(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.name));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(String(response.status()));
  });
  const response = await page.goto(url);
  expect(response?.status()).toBe(200);
  const html = await response!.text();
  expect(
    /FOLKLEDGER_PRIVATE_PROBE|FOLKLEDGER_MODE|FOLKLEDGER_SQLITE_PATH/.test(
      html,
    ),
  ).toBe(false);
  await expect(page.getByText('Family history research')).toBeVisible();
  await expect(page.getByText(/Fictional records only/)).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('display', 'grid');
  expect(
    await page
      .locator('main img')
      .evaluateAll((images) =>
        images.map((image) => (image as HTMLImageElement).naturalWidth > 0),
      ),
  ).toEqual([true, true]);
  await expect(page.getByRole('img', { name: 'Folkledger' })).toBeVisible();
  expect(errors).toEqual([]);
}

test('public preview rejects sign-in without a usable secret', async ({
  request,
}) => {
  const response = await request.post(url + 'session/start', {
    headers: { origin: new URL(url).origin, 'x-folkledger': 'session' },
    data: 'fictional-only-test-owner',
  });
  expect(response.status()).toBe(503);
  expect(response.headers()['set-cookie']).toBeUndefined();
});

test('public page loads with stylesheet and both images', async ({ page }) => {
  await checkPage(page);
});

test('a blocked wordmark fails the same check, then recovers', async ({
  page,
}) => {
  const logo = /\/folkledger(?:-[\w-]+)?\.svg(?:\?.*)?$/;
  await page.route(logo, (route) => route.abort());
  await expect(checkPage(page)).rejects.toThrow();
  expect(
    await page
      .locator('h1 img')
      .evaluate((image) => (image as HTMLImageElement).naturalWidth),
  ).toBe(0);
  await page.unroute(logo);
  await checkPage(page);
});
