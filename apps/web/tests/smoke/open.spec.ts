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
  await field.fill(title);
  let first: string | undefined;
  await page.route('**/*_serverFn*/*', async (route) => {
    if (!route.request().postData()?.includes('createQuestion'))
      return route.continue();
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
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Fictional owner password')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await signIn();
  await page.getByRole('link', { name: 'Reed tree' }).click();
  await check();
});
