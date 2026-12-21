import { expect, test } from '@playwright/test';

test('open a question on a blank Reed tree and reconcile a lost response across sessions', async ({
  page,
}) => {
  const url = 'http://127.0.0.1:' + Number(process.env.FOLKLEDGER_PORT);
  const password = process.env.FOLKLEDGER_OWNER_PASSWORD;
  if (!password) throw Error('Supply the fictional owner password.');
  const title = 'Did M. Reed own a Nashville store in 1904?';
  const signIn = async () => {
    await page.getByLabel('Fictional owner password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
  };
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(url + '/dashboard');
  await signIn();
  const field = page.getByRole('textbox', {
    name: 'Research question for the Reed tree',
  });
  await expect(field).toBeEditable();
  await expect(page.getByRole('link', { name: 'Reed tree' })).toHaveCount(0);
  const submit = page.getByRole('button', { name: 'Open question' });
  const writes: string[] = [];
  page.on('request', (request) => {
    const body = request.postData();
    if (body?.includes('createQuestion')) writes.push(body);
  });
  const errors: string[] = [];
  page.on('console', (message) => {
    if (/hydration|react error #418/i.test(message.text()))
      errors.push(message.text());
  });
  await field.fill(title);
  await expect(page.getByRole('status')).toContainText(
    'available for recovery',
  );
  expect(
    await page.evaluate(() => JSON.stringify(sessionStorage)),
  ).not.toContain('Nashville');
  const scripts = /\.js(?:\?|$)/;
  await page.route(scripts, (route) => route.abort());
  await page.reload({ waitUntil: 'commit' });
  await expect(field).toHaveAccessibleDescription(/Checking access/);
  await expect(field).toHaveAttribute('readonly', '');
  await field.press('x');
  await expect(field).toHaveValue('');
  await expect(submit).toBeDisabled();
  await page.unroute(scripts);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(scripts, async (route) => {
    await gate;
    await route.continue();
  });
  const requested = page.waitForRequest(scripts);
  await page
    .getByRole('link', { name: 'Reload page' })
    .click({ noWaitAfter: true });
  await requested;
  await expect(field).not.toBeEditable();
  release();
  await expect(field).toHaveValue(title);
  await expect(field).toBeFocused();
  await expect(page.getByRole('status')).toContainText('Draft restored');
  await page.evaluate(() =>
    window.dispatchEvent(new Event('vite:preloadError', { cancelable: true })),
  );
  await expect(submit).toBeDisabled();
  await expect(field).toHaveValue(title);
  await page.getByRole('link', { name: 'Reload page' }).click();
  await expect(field).toBeEditable();
  await expect(field).toHaveValue(title);
  await expect(field).toBeFocused();
  const stored = await page.evaluate(() => {
    const name = Object.keys(sessionStorage).find((key) =>
      key.startsWith('reed.question.'),
    )!;
    const value = sessionStorage.getItem(name)!;
    sessionStorage.setItem(name, 'incompatible');
    return { name, value };
  });
  await page.reload();
  await expect(page.getByRole('status')).toContainText('could not be opened');
  await expect(field).toHaveValue('');
  await expect(field).not.toBeEditable();
  await expect(submit).toBeDisabled();
  await page.evaluate(({ name, value }) => {
    if (sessionStorage.getItem(name) !== 'incompatible')
      throw Error('Overwrote incompatible draft');
    sessionStorage.setItem(name, value);
  }, stored);
  await page.reload();
  await expect(field).toHaveValue(title);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
  await page.unroute(scripts);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('reed.question.')) {
        Storage.prototype.setItem = original;
        throw new DOMException('Full', 'QuotaExceededError');
      }
      original.call(this, key, value);
    };
  });
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Question not sent');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(title);
  expect(writes).toEqual([]);
  let first: string | undefined;
  await page.route('**/*_serverFn*/*', async (route) => {
    if (!route.request().postData()?.includes('createQuestion'))
      return route.continue();
    if (writes.length === 1)
      return route.fulfill({ status: 200, json: { status: 'applied' } });
    const response = await route.fetch();
    expect(response.headers()['cache-control']).toContain('no-store');
    const result = await response.json();
    if (!first) {
      expect(result.status).toBe('applied');
      first = result.question.questionId;
      return route.abort();
    }
    expect(result.status).toBe('alreadyApplied');
    expect(result.question.questionId).toBe(first);
    return route.fulfill({ response });
  });
  await page.getByRole('button', { name: 'Open question' }).click();
  await expect(page.getByRole('alert')).toContainText('confirm the save');
  await expect(field).toHaveValue(title);
  await expect(field).not.toBeEditable();
  await expect(field).toBeFocused();
  expect(first).toBeUndefined();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('alert')).toContainText('confirm the save');
  expect(first).toBeTruthy();
  await page.reload();
  await expect(field).toHaveValue(title);
  await expect(field).not.toBeEditable();
  expect(writes).toHaveLength(2);
  await page.getByRole('button', { name: 'Try again' }).click();
  const check = async () => {
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    expect(first).toBeTruthy();
    expect(new URL(page.url()).searchParams.get('questionId')).toBe(first);
    await expect(page.getByText('Revision 1 · 0 sources')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Attach evidence' }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  };
  await check();
  expect(writes).toHaveLength(3);
  expect(new Set(writes).size).toBe(1);
  expect(writes[0]).toContain(title);
  expect(
    await page.evaluate(() =>
      Object.keys(sessionStorage).some((key) =>
        key.startsWith('reed.question.'),
      ),
    ),
  ).toBe(false);
  await page.getByRole('link', { name: 'New question' }).click();
  await field.fill('Conflicting request');
  await page.route('**/*_serverFn*/*', async (route) => {
    if (!route.request().postData()?.includes('createQuestion'))
      return route.fallback();
    const response = await route.fetch({
      postData: writes[0]!.replace(title, 'Conflicting request'),
    });
    expect(await response.json()).toMatchObject({
      status: 'invalid',
      issue: 'operationConflict',
    });
    return route.fulfill({ response });
  });
  await submit.click();
  await expect(field).not.toBeEditable();
  await page.getByRole('button', { name: 'Discard draft' }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  await page.reload();
  await expect(field).toBeEditable();
  await expect(field).toHaveValue('');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Fictional owner password')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await signIn();
  await page.getByRole('link', { name: 'Reed tree' }).click();
  await check();
});
