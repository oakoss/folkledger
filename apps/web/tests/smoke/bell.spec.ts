import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.use({ hasTouch: true });
test('inspect the Bell entry and reverse only its attribution', async ({
  page,
}) => {
  test.setTimeout(90000);
  const url =
    'http://127.0.0.1:' + Number(process.env.FOLKLEDGER_PORT) + '/bell';
  const password = process.env.FOLKLEDGER_OWNER_PASSWORD;
  if (!password) throw Error('Supply the fictional owner password.');
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const dialog = page.getByRole('dialog');
  const inspect = button('Inspect census');
  const note = page.getByLabel('Private review note');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.name));
  await page.goto(url);
  await page.getByLabel('Fictional owner password').fill(password);
  await button('Sign in').click();
  await expect(page).toHaveURL(url);
  await expect(page.getByText('Son of Ruth Bell · Born 1891')).toBeVisible();
  await expect(page.getByText('Son of Henry Bell · Born 1893')).toBeVisible();
  const positions = await page
    .getByRole('heading', { name: 'Alex Bell', exact: true })
    .evaluateAll((items) => items.map((el) => el.getBoundingClientRect().top));
  expect(positions).toHaveLength(2);
  expect(positions[0]).toBe(positions[1]);
  for (const name of ['Home', 'Tree', 'Family', 'Research', 'Sources']) {
    await button(name).press('Enter');
    await expect(button(name)).toHaveAttribute('aria-current', 'page');
    if (name === 'Tree' || name === 'Family')
      await button('Compare records').press('Enter');
  }
  await button('Research').tap();
  await button('Leave pending').click();
  await expect(page.getByText(/Left pending/)).toBeVisible();
  await button('Neither candidate').click();
  await expect(button('Confirm withdrawal')).toBeDisabled();
  await button('Cancel').click();
  await note.fill('PRIVATE_BELL_NOTE');
  await inspect.focus();
  const position = await page.evaluate(() => scrollY);
  await inspect.press('Enter');
  await expect(dialog).toContainText(
    'Nashville census, 1910, household 12 · 14 Pine Street',
  );
  await expect(dialog).toContainText('Thomas Bell, head.');
  await expect(dialog).toContainText('Alex Bell, 19, boarder.');
  await expect(dialog).toContainText(
    'Copied tree, household 12 · Alex Bell, son of Thomas Bell',
  );
  await page.keyboard.press('Escape');
  await expect(inspect).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(position);
  await expect(note).toHaveValue('PRIVATE_BELL_NOTE');
  for (const name of ['Account', 'Activity', 'Help']) {
    await button(name).press('Enter');
    await expect(dialog).toHaveAccessibleName(name);
    if (name === 'Help')
      await page.getByLabel('Census shortcut').selectOption('E');
    await button('Close').click();
  }
  await page.getByRole('link', { name: 'Folkledger' }).click();
  await page.getByRole('link', { name: 'Bell census review' }).click();
  await expect(inspect).toBeVisible();
  await page.keyboard.press('Alt+Shift+c');
  await expect(dialog).not.toBeVisible();
  await note.press('Alt+Shift+e');
  await expect(dialog).not.toBeVisible();
  await page.getByRole('heading', { level: 1 }).focus();
  await page.evaluate(() => {
    const show = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      document.body.dataset.opens = String(
        Number(document.body.dataset.opens ?? 0) + 1,
      );
      show.call(this);
    };
  });
  await page.keyboard.press('Alt+Shift+e');
  await expect(page.locator('body')).toHaveAttribute('data-opens', '1');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await page.setViewportSize({ width: 800, height: 740 });
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2';
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(() => {
    document.documentElement.style.zoom = '1';
  });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' });
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
  });
  await inspect.tap();
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button('Close').tap();
  await expect(inspect).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ forcedColors: 'none' });
  await page.evaluate(() => {
    document.documentElement.dir = 'ltr';
  });
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
    [],
  );
  await button('Withdraw attribution').tap();
  const reason = page.getByLabel('Reason for this decision');
  await reason.fill('No corroborating record.');
  await inspect.tap();
  await button('Close').tap();
  await expect(reason).toHaveValue('No corroborating record.');
  const other = await page.context().newPage();
  await other.goto(url);
  await other.getByText('Edit profile').first().click();
  const long = 'Alexandre-Émile '.repeat(6).trim() + ' Bell';
  await other.getByLabel('Display name').first().fill(long);
  await other.getByRole('button', { name: 'Save name' }).first().click();
  await expect(
    other.getByRole('heading', { name: long, exact: true }),
  ).toBeVisible();
  await button('Confirm withdrawal').click();
  await expect(page.getByRole('alert')).toContainText('changed');
  await expect(button('Confirm withdrawal')).toHaveCount(0);
  await button('Dismiss notice').press('Enter');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(
    page.getByRole('heading', { name: long, exact: true }),
  ).toBeVisible();
  await button('Withdraw attribution').click();
  await reason.fill('A boarder is not necessarily a son.');
  await button('Confirm withdrawal').click();
  await expect(page.getByText('Boarder unidentified')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Attribution withdrawn').first()).toBeVisible();
  await expect(page.getByText('Earlier names · Alex Bell')).toBeVisible();
  await expect(page.getByText(/Henry Bell/).first()).toBeVisible();
  await inspect.click();
  await expect(dialog).toContainText('Alex Bell, 19, boarder.');
  await button('Close').click();
  await note.fill('PRIVATE_BELL_NOTE');
  await button('Shared-screen preview').click();
  await expect(note).toBeHidden();
  await expect(
    page.getByRole('heading', { name: long, exact: true }),
  ).toBeVisible();
  expect(await page.locator('body').ariaSnapshot()).not.toMatch(
    /PRIVATE_BELL_NOTE|necessarily a son|Edit profile/,
  );
  await button('Compare records').click();
  await expect(note).toHaveValue('PRIVATE_BELL_NOTE');
  await page.emulateMedia({ media: 'print' });
  await expect(note).toBeHidden();
  await expect(page.getByRole('figure')).toContainText(
    'Nashville census, 1910, household 12 · 14 Pine Street',
  );
  await expect(
    page.getByRole('heading', { name: long, exact: true }),
  ).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await other.reload();
  await other.getByText('Edit profile').last().click();
  await other.getByRole('button', { name: 'Restrict profile' }).last().click();
  await other.getByRole('button', { name: 'Remove access' }).click();
  await expect(other.getByText(/Henry Bell/)).toHaveCount(0);
  await page.getByText('Edit profile').last().click();
  await page.getByLabel('Display name').last().fill('Stale edit');
  await button('Save name').last().click();
  await expect(page.getByRole('alert')).toContainText('changed');
  expect(await page.locator('body').ariaSnapshot()).not.toMatch(
    /Henry|1893|Stale edit/,
  );
  await expect(page.getByText('Edit profile')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: long, exact: true }),
  ).toBeVisible();
  await other.close();
  expect(errors).toEqual([]);
});
