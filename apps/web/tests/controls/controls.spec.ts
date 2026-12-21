import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { research } from '../../src/modules/research/messages';

test('native submission preserves early typing and detects the unguarded reset', async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/client.tsx', async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto('/?immediate', { waitUntil: 'commit' });
  const input = page.getByLabel('Immediate');
  const control = page.getByLabel('Unguarded');
  for (const field of [input, control]) {
    await field.fill('Typed & checked');
    await expect(field).toHaveValue('Typed & checked');
  }
  release();
  const submit = page.getByRole('button', { name: 'Ready' });
  await expect(submit).toBeVisible();
  await expect(input).toHaveValue('Typed & checked');
  await expect(control).toHaveValue('Initial');
  const response = page.waitForResponse('**/submit');
  await submit.click();
  const values = new URLSearchParams(await (await response).text());
  expect(values.get('reading')).toBe('Typed & checked');
  expect(values.get('control')).toBe('Initial');
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the immediate field submits its visible value', async ({ page }) => {
    await page.goto('/?immediate');
    const input = page.getByLabel('Immediate');
    await input.fill('Verbatim & immediate');
    const visible = await input.inputValue();
    expect(visible).toBe('Verbatim & immediate');
    const response = page.waitForResponse('**/submit');
    await page.getByRole('button', { name: 'Submit' }).click();
    expect(
      new URLSearchParams(await (await response).text()).get('reading'),
    ).toBe(visible);
  });
});

async function expectStatusGap(page: Page) {
  const gap = () =>
    page.locator('[data-slot="alert"]').evaluate((alert) => {
      const bottom = Math.max(
        ...Array.from(
          document.querySelectorAll('main button'),
          (button) => button.getBoundingClientRect().bottom,
        ),
      );
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      return (alert.getBoundingClientRect().top - bottom) / rem;
    });
  await expect.poll(gap).toBeCloseTo(1);
}

test('typed dates and plurals preserve calendar days and reject invalid inputs', () => {
  expect(research.source.date({ date: '1904-01-01' }, 'en-US')).toBe(
    'Source date · Jan 1, 1904',
  );
  expect(research.source.count({ count: 1 })).toBe('1 source');
  expect(research.source.count({ count: 2 })).toBe('2 sources');
  expect(() => research.source.date({ date: '1904-02-31' })).toThrow(
    RangeError,
  );
  expect(() => research.source.count({ count: -1 })).toThrow(RangeError);
  // @ts-expect-error A plural count must stay numeric.
  expect(() => research.source.count({ count: '2' })).toThrow(RangeError);
});

test('Tree and Cite retain their names, focus and actions without icons', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  const tree = page.getByRole('button', { name: 'Tree' });
  const cite = page.getByRole('button', { name: 'Cite' });
  await expect(tree, errors.join('\n')).toBeEnabled({ timeout: 12000 });
  await expectStatusGap(page);
  await expect(page.locator('svg.tabler-icon-sitemap')).toHaveCount(1);
  await expect(page.locator('svg.tabler-icon-quote')).toHaveCount(1);
  await expect(cite).toHaveCSS('background-color', 'rgb(21, 62, 52)');
  await expect(tree.locator('svg')).toHaveCSS('width', '16px');
  await expect(page.locator('svg.tabler-icon-info-circle')).toHaveCount(1);
  await expect(page.locator('svg:not(.tabler-icon)')).toHaveCount(0);
  await expect(page.getByRole('img')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '', exact: true })).toHaveCount(
    0,
  );
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map((v) => [v.id, v.nodes.map((n) => n.failureSummary)]),
  ).toEqual([]);
  await page.addStyleTag({ content: 'svg{display:none!important}' });
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Proposed reading')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Back' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(tree).toBeFocused();
  await expect(tree).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.locator('output')).toHaveText('tree');
  await page.keyboard.press('Tab');
  await expect(cite).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('output')).toHaveText('cite');
  expect(errors).toEqual([]);
});

test('holds the field and actions until hydration, then announces the required wording', async ({
  page,
}) => {
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/client.tsx', async (route) => {
    await delayed;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const input = page.getByLabel('Proposed reading');
  await expect(input).toHaveAttribute('readonly', '');
  await expect(input).toHaveAccessibleDescription(
    'The form will be available shortly.',
  );
  await expect(page.getByRole('button', { name: 'Cite' })).toBeDisabled();
  release();
  await expect(input).toBeEditable();
  expect(
    await page
      .getByRole('button', { name: 'Cite' })
      .evaluate((el) => getComputedStyle(el).opacity),
  ).toBe('1');
  await expect(input).toHaveValue('Mary Reed');
  await input.selectText();
  await input.press('Backspace');
  await expect(input).toHaveValue('');
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  await input.press('Tab');
  await expect(
    page.getByText('Enter the wording shown in the source.'),
  ).toBeVisible();
  await expect(input).toHaveAccessibleDescription(
    'Enter the wording shown in the source.',
  );
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map((v) => [v.id, v.nodes.map((n) => n.failureSummary)]),
  ).toEqual([]);
  await input.fill('M. Reed');
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
});

test.describe('narrow screens', () => {
  test.use({
    viewport: { width: 320, height: 750 },
    hasTouch: true,
    reducedMotion: 'reduce',
    timezoneId: 'America/Chicago',
  });
  test('preserves source direction and focus with long labels and RTL navigation', async ({
    page,
  }) => {
    await page.goto('/?rtl&gb&long');
    const back = page.getByRole('button', { name: 'Back' });
    await expect(back).toBeEnabled();
    await expectStatusGap(page);
    await expect(page.getByText('Empleado de tienda')).toBeVisible();
    await expect(page.locator('main')).toHaveCSS('direction', 'rtl');
    await expect(back.locator('svg')).toHaveCSS('rotate', '180deg');
    await expect(page.locator('bdi[lang=es]')).toHaveCSS('direction', 'ltr');
    await expect(page.locator('bdi[lang=ar]')).toHaveCSS('direction', 'rtl');
    await expect(page.getByText('Source date · 1 Jan 1904')).toBeVisible();
    await expect(page.getByText('2 sources')).toHaveCSS('direction', 'ltr');
    const tree = page.getByRole('button', { name: /Consultar/ });
    await tree.tap();
    await expect(page.locator('output')).toHaveText('tree');
    expect(
      await tree.evaluate((el) =>
        parseFloat(getComputedStyle(el).transitionDuration),
      ),
    ).toBeLessThan(0.001);
    await page.locator('html').evaluate((el) => {
      el.style.fontSize = '200%';
    });
    await expectStatusGap(page);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    expect(
      await tree.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          el.scrollHeight <= el.clientHeight + 1,
      ),
    ).toBe(true);
    await page.reload();
    await expect(page.locator('bdi[lang=ar]')).toHaveText('مريم');
  });
});
