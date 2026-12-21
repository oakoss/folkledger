import { expect, test } from '@playwright/test';

const url = 'http://127.0.0.1:' + Number(process.env.FOLKLEDGER_PORT);
const target = '/dashboard?treeId=reed&questionId=ownership';
const title = 'Did M. Reed own a Nashville store in 1904?';
const probe = 'FOLKLEDGER_PRIVATE_PROBE';
const password = process.env.FOLKLEDGER_OWNER_PASSWORD;

test('a private link resumes only authorized evidence and drops late results', async ({
  page,
  request,
}) => {
  if (!password)
    throw new Error(
      'Supply the synthetic preview password to the smoke suite.',
    );
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.name));
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      /hydrat|react error/i.test(message.text())
    )
      errors.push('hydration');
  });
  const blocked = await request.post(url + '/session/start', {
    headers: { origin: 'https://example.org', 'x-folkledger': 'session' },
    data: password,
  });
  expect(blocked.status()).toBe(403);
  const resume = target.replace('dashboard', 'sign-in');
  for (const [path, destination] of [
    [target, resume],
    [target + '&redirect=https://example.org', '/sign-in'],
    ['/dashboard', '/sign-in'],
    ['/dashboard?treeId=reed', '/sign-in'],
    ['/dashboard?redirect=https://example.org', '/sign-in'],
  ]) {
    const response = await request.get(url + path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(destination);
    expect(response.headers()['cache-control']).toContain('no-store');
    expect(await response.text()).not.toContain(title);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  const login = await page.goto(url + target);
  expect(await login!.text()).not.toMatch(
    /Mary Reed|Nashville|FOLKLEDGER_PRIVATE_PROBE|2 sources/,
  );
  const input = page.getByLabel('Fictional owner password');
  const submit = async (value: string) => {
    await input.fill(value);
    const response = page.waitForResponse(url + '/session/start');
    await page.getByRole('button', { name: 'Sign in' }).click();
    return (await response).status();
  };
  expect(await submit('deliberately-wrong-preview-password')).toBe(401);
  await expect(page.getByRole('alert')).toContainText('Sign-in failed');
  await expect(page.locator('body')).not.toContainText(title);
  const navigation = page.waitForResponse(
    (r) => r.request().isNavigationRequest() && r.url() === url + target,
  );
  const read = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url().includes('_serverFn'),
  );
  expect(await submit(password)).toBe(204);
  const html = await (await navigation).text();
  expect(html).not.toMatch(/Mary Reed|Nashville|FOLKLEDGER_PRIVATE_PROBE/);
  const result = await read;
  const sessionCookie = await result.request().headerValue('cookie');
  expect(Boolean(sessionCookie)).toBe(true);
  expect(result.headers()['cache-control']).toContain('no-store');
  const content = await result.text();
  expect(content).not.toMatch(
    /FOLKLEDGER_PRIVATE_PROBE|Mill operator|attachment|Restricted/,
  );
  expect(content).toContain('Mary Reed');
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await expect(page.getByText('Revision 1 · 2 sources')).toBeVisible();
  await expect(page.getByText('Review the evidence')).toBeVisible();
  await expect(page.getByText(/Derived from directory page 118/)).toBeVisible();
  expect(await page.locator('html').innerHTML()).not.toContain(probe);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 900 });
  const mill = page.getByRole('link', { name: 'Mill tree' });
  await mill.click();
  await expect(page.getByText('Mill register, page 3')).toBeVisible();
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  let notify!: () => void;
  const started = new Promise<void>((resolve) => {
    notify = resolve;
  });
  await page.route('**/*_serverFn*/*', async (route) => {
    if (
      route.request().method() !== 'POST' ||
      !route.request().postData()?.includes('reed')
    )
      return route.continue();
    const response = await route.fetch();
    notify();
    await hold;
    await route.fulfill({ response });
  });
  await page.getByRole('link', { name: 'Reed tree' }).click();
  await started;
  await mill.click();
  await expect(page.getByText('Mill register, page 3')).toBeVisible();
  release();
  await page.unrouteAll({ behavior: 'wait' });
  await expect(page.locator('body')).not.toContainText(title);
  await page.goBack();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.goto(url + target.replace('reed', 'forbidden'));
  await expect(page.getByRole('alert')).toHaveText(
    'This question is unavailable.',
  );
  expect(await page.locator('html').innerHTML()).not.toMatch(
    /Mary Reed|Nashville|FOLKLEDGER_PRIVATE_PROBE|2 sources/,
  );
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(input).toBeVisible();
  const replay = await request.get(url + target, {
    maxRedirects: 0,
    headers: { cookie: sessionCookie! },
  });
  expect(replay.status()).toBe(307);
  await page.goto(url + target);
  await expect(input).toBeVisible();
  expect(errors).toEqual([]);
});

test('restricting the attributed profile invalidates an open Bell confirmation', async ({
  page,
}) => {
  if (!password) throw Error('Supply the fictional owner password.');
  await page.goto(url + '/bell');
  await page.getByLabel('Fictional owner password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Withdraw attribution' }).click();
  await page
    .getByLabel('Reason for this decision')
    .fill('Recheck Ruth and the 1891 attribution.');
  const owner = await page.context().newPage();
  await owner.goto(url + '/bell');
  await owner.getByText('Edit profile').first().click();
  await owner.getByRole('button', { name: 'Restrict profile' }).click();
  await owner.getByRole('button', { name: 'Remove access' }).click();
  await expect(owner.getByText(/Ruth Bell/)).toHaveCount(0);
  const response = page.waitForResponse(
    (r) => r.request().postData()?.includes('withdraw') === true,
  );
  await page.getByRole('button', { name: 'Confirm withdrawal' }).click();
  const payload = await (await response).text();
  expect(payload).not.toMatch(/Ruth|1891/);
  expect(payload).toContain('Henry Bell');
  await expect(page.getByRole('alert')).toContainText('changed');
  await expect(
    page.getByRole('button', { name: 'Confirm withdrawal' }),
  ).toHaveCount(0);
  await expect(page.getByText('Identity pending')).toBeVisible();
  expect(await page.locator('body').ariaSnapshot()).not.toMatch(
    /Ruth|1891|Attribution withdrawn/,
  );
  await page.getByRole('button', { name: 'Inspect census' }).click();
  await expect(page.getByRole('dialog')).toContainText(
    'Alex Bell, 19, boarder.',
  );
  await owner.close();
});
