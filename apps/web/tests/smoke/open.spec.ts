import { readFileSync, writeFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { inventory } from './cache';

async function checkCitationLinks(path: string) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({ data: new Uint8Array(readFileSync(path)) });
  try {
    const pdf = await task.promise;
    const body = await pdf.getPage(1);
    const notes = await pdf.getPage(pdf.numPages);
    type Link = {
      dest: [{ num: number }, unknown, number, number];
      rect: number[];
    };
    const citations: Link[] = await body.getAnnotations();
    const links: Link[] = await notes.getAnnotations();
    expect(citations).toHaveLength(4);
    expect(links).toHaveLength(6);
    const returns = links.filter((link) => link.dest[0].num === body.ref?.num);
    expect(returns).toHaveLength(4);
    for (const [index, citation] of citations.entries()) {
      const back = returns[index]!;
      expect(citation.dest[0].num).toBe(notes.ref?.num);
      expect(citation.dest[3]).toBeGreaterThanOrEqual(back.rect[3]!);
      expect(citation.dest[3]).toBeLessThan(
        returns[index - 1]?.rect[3] ?? notes.view[3]!,
      );
      expect(back.dest[3]).toBeGreaterThanOrEqual(citation.rect[3]!);
      expect(back.dest[3]).toBeLessThan(
        citations[index - 1]?.rect[3] ?? body.view[3]!,
      );
    }
  } finally {
    await task.destroy();
  }
}

test('open a question on a blank Reed tree and reconcile a lost response across sessions', async ({
  page,
}) => {
  const url = 'http://127.0.0.1:' + Number(process.env.FOLKLEDGER_PORT);
  const outside: string[] = [];
  await page.context().route(/^https?:\/\//, (route) => {
    if (new URL(route.request().url()).origin === url) return route.fallback();
    outside.push(route.request().resourceType());
    return route.abort();
  });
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
  await test.step('walk through the guide without sending or losing a draft', async () => {
    const tour = page.getByRole('button', { name: 'Quick start' });
    const dialog = page.getByRole('dialog', {
      name: 'Your first research question',
    });
    await expect(dialog).toHaveCount(0);
    await tour.press('Enter');
    await expect(dialog).toContainText('Start with one question');
    await page.keyboard.press('Escape');
    await expect(tour).toBeFocused();
    await tour.press('Enter');
    const next = dialog.getByRole('button', { name: 'Next' });
    await next.press('Enter');
    await expect(dialog).toContainText('Read the original');
    expect(
      (
        await new AxeBuilder({ page }).include('dialog[open]').analyze()
      ).violations.map((v) => v.id),
    ).toEqual([]);
    await dialog.getByRole('button', { name: 'Previous' }).press('Enter');
    await expect(dialog).toContainText('Start with one question');
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await next.click();
    await expect(dialog).toContainText('Leave a trail');
    await dialog.getByRole('button', { name: 'Finish' }).press('Enter');
    await expect(tour).toBeFocused();
    await tour.press('Enter');
    await expect(dialog).toContainText('Start with one question');
    await dialog.getByRole('button', { name: 'Close guide' }).click();
    await expect(tour).toBeFocused();
    await expect(field).toHaveValue(title);
    expect(writes).toHaveLength(0);
  });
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
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Fictional owner password')).toBeVisible();
  expect(await page.content()).not.toContain(title);
  await signIn();
  await expect(field).toHaveValue(title);
  await expect(field).toBeFocused();
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(1);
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
  await test.step('attach both Reed copies, inspect separately and withdraw the directory', async () => {
    const path = (name: string) =>
      fileURLToPath(
        new URL(
          '../../../../docs/specs/fixtures/reed-' + name + '.svg',
          import.meta.url,
        ),
      );
    const file = page.getByLabel('Study file');
    const context = page.getByLabel('Where did you get this copy?');
    const button = (name: string) =>
      page.getByRole('button', { name, exact: true });
    const attach = button('Attach verified copy');
    const bytes = readFileSync(path('directory'));
    const damaged = Buffer.from(bytes);
    damaged[30] = damaged[30]! ^ 1;
    await file.setInputFiles({
      name: 'reed-directory.svg',
      mimeType: 'image/svg+xml',
      buffer: damaged,
    });
    await context.fill('Study room copy');
    await attach.click();
    await expect(page.getByRole('status')).toContainText('unchanged');
    await expect(context).toHaveValue('Study room copy');
    await expect(page.locator('article img')).toHaveCount(0);
    await file.setInputFiles(path('directory'));
    let lost = false;
    await page.route('**/*_serverFn*/*', async (route) => {
      if (lost || !route.request().postData()?.includes('attachSource'))
        return route.fallback();
      const response = await route.fetch();
      expect(response.headers()['cache-control']).toContain('no-store');
      expect(await response.json()).toMatchObject({ status: 'applied' });
      lost = true;
      return route.abort();
    });
    await attach.click();
    await button('Try again').click();
    const directory = page.getByRole('heading', {
      name: 'Directory, page 118',
    });
    await expect(directory).toBeVisible();
    await expect(page.getByText(/Imported ·/)).toHaveCount(1);
    await expect(page.getByText(/Inspected ·/)).toHaveCount(0);
    await expect(page.locator('article img')).toHaveAttribute(
      'src',
      'data:image/svg+xml;base64,' + bytes.toString('base64'),
    );
    const other = await page.context().newPage();
    await other.goto(page.url());
    await other.getByRole('button', { name: 'Record inspection' }).click();
    await expect(other.getByText(/Inspected ·/)).toHaveCount(1);
    await other.close();
    await context.fill('Manual lookup');
    await button('Record inspection').click();
    await expect(page.getByRole('status')).toContainText(
      'latest source history',
    );
    await expect(context).toHaveValue('Manual lookup');
    await expect(page.getByText(/Inspected ·/)).toHaveCount(1);
    await button('Confirm transcription').click();
    await expect(page.getByText(/Transcription checked ·/)).toBeVisible();
    const reading = page.getByLabel('Name as read');
    await expect(reading).toHaveAccessibleDescription(/Mary Reed/);
    await reading.fill('Mary Reed');
    const cited = button('View cited page');
    await cited.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('M. Reed, clerk');
    await page.keyboard.press('Escape');
    await expect(cited).toBeFocused();
    await expect(reading).toHaveValue('Mary Reed');
    await button('Save reading').click();
    await expect(page.getByText(/Mary Reed, clerk/)).toBeVisible();
    await file.setInputFiles(path('index'));
    await page.getByLabel('Who may read this copy?').selectOption('tree');
    await attach.click();
    const index = page.getByRole('heading', { name: 'Index, entry 17' });
    await expect(index).toBeVisible();
    await page
      .locator('article')
      .filter({ has: index })
      .last()
      .getByRole('button', { name: 'Record lookup' })
      .click();
    await expect(page.getByText(/Located ·/)).toBeVisible();
    await expect(page.getByText(/Independence unknown/)).toBeVisible();
    await page.getByRole('button', { name: /Link to inspected page/ }).click();
    await expect(
      page.getByText(/Two citations share one origin/),
    ).toBeVisible();
    await cited.last().click();
    await expect(dialog).toContainText('Directory, page 118');
    await button('Back to reading').click();
    await expect(cited.last()).toBeFocused();
    await test.step('record index search and page inspection separately', async () => {
      const logs = page.getByText('Log a search or inspection', {
        exact: true,
      });
      await logs.last().click();
      await button('Save attempt').click();
      await expect(
        page.locator('li strong').filter({ hasText: 'Index entry found' }),
      ).toHaveCount(1);
      await logs.last().click();
      await logs.first().focus();
      await page.keyboard.press('Enter');
      await button('Save attempt').click();
      await expect(
        page.locator('li strong').filter({ hasText: 'Page inspected' }),
      ).toHaveCount(1);
    });
    await page.setViewportSize({ width: 320, height: 812 });
    await page.reload();
    await expect(page.getByText('Revision 1 · 2 sources')).toBeVisible();
    await expect(page.getByText(/Mary Reed, clerk/)).toBeVisible();
    await expect(
      page.getByText(/Two citations share one origin/),
    ).toBeVisible();
    await expect(page.getByText(/1904 · Gregorian · Year only/)).toBeVisible();
    await expect(
      page.getByText(/Cedar Quay Goods · 18 Example Row/),
    ).toBeVisible();
    await expect(page.getByText(/Identity uncertain/)).toBeVisible();
    for (const [term, definition] of [
      ['What is a transcription?', 'It’s a written copy'],
      ['What counts as independent evidence?', 'Two references can repeat'],
    ] as const) {
      const help = page.getByText(term, { exact: true });
      await help.press('Enter');
      await expect(page.getByText(definition, { exact: false })).toBeVisible();
      await help.press('Enter');
    }
    const browser = page.context().browser();
    if (!browser) throw Error('Expected browser');
    await test.step('correct only the transcription and recover a lost acceptance', async () => {
      const propose = async () => {
        await page.getByText('Propose a correction', { exact: true }).click();
        await page.getByLabel('Corrected name').fill('M. Reed');
        await page
          .getByLabel('Reason for the correction')
          .fill('Page 118 gives an initial.');
        await button('Save proposal').click();
        await expect(button('Accept correction')).toBeEnabled();
        await expect(
          page.getByRole('group', { name: 'Awaiting review', exact: true }),
        ).toBeFocused();
        await expect(page.getByText(/Mary Reed, clerk/)).toBeVisible();
      };
      await propose();
      await button('Decline correction').click();
      await expect(page.getByText(/^Declined ·/)).toBeVisible();
      await propose();
      await page.reload();
      await expect(button('Accept correction')).toBeEnabled();
      await cited.first().click();
      await expect(dialog).toContainText('M. Reed, clerk');
      await button('Back to reading').click();
      let lost = false;
      await page.route('**/*_serverFn*/*', async (route) => {
        if (lost || !route.request().postData()?.includes('reviewCorrection'))
          return route.fallback();
        const response = await route.fetch();
        expect(await response.json()).toMatchObject({ status: 'applied' });
        lost = true;
        return route.abort();
      });
      await button('Accept correction').click();
      await button('Try again').click();
      await expect(page.getByText(/^Accepted ·/)).toHaveCount(1);
      for (const name of ['Declined', 'Accepted']) {
        const decision = page.getByRole('group', { name, exact: true });
        await expect(decision).toContainText('Self-review');
        await expect(decision.locator('del')).toHaveText('Mary Reed');
        await expect(decision.locator('ins')).toHaveText('M. Reed');
      }
      await expect(page.getByText(/Reading changed\. Review/)).toHaveCount(2);
      await expect(
        page.getByText(/Independent residence evidence/),
      ).toBeVisible();
      await expect(page.getByText(/Reading revision 2/)).toBeVisible();
      await expect(page.getByText(/Version 1 · Mary$/i)).toBeVisible();
      await expect(button('Accept correction')).toHaveCount(0);
      await button('Refresh draft references').click();
      await expect(button('Refresh draft references')).toHaveCount(0);
      await expect(page.getByText(/Reading changed\. Review/)).toHaveCount(2);
    });
    await test.step('compare the household and preview without withdrawing', async () => {
      const reason = page.getByLabel('Reason for this decision');
      await expect(
        page.getByText('Martha Reid household, 7 Sample Lane'),
      ).toBeVisible();
      await expect(button('Approve exercise link')).toBeDisabled();
      await reason.fill('The similar names leave the identity unresolved.');
      await button('Neither candidate').click();
      await expect(page.getByText(/Neither selected/)).toBeVisible();
      await reason.fill('Exercise the disputed index and household match.');
      await button('Approve exercise link').click();
      await expect(button('Preview withdrawal')).toBeEnabled();
      await expect(
        page.getByRole('heading', { name: 'Profiles linked' }),
      ).toBeInViewport();
      await expect(page.getByRole('status')).toBeFocused();
      await expect(page.getByText('Where you left off')).toHaveCount(0);
      await page.reload();
      await expect(
        page.getByText(/Earlier decision · Neither candidate/),
      ).toBeVisible();
      await expect(page.getByText(/Neither selected/)).toHaveCount(0);
      await expect(
        page.locator('p').filter({ hasText: 'Reason for linking' }),
      ).toContainText('Exercise the disputed index and household match.');
      for (const width of [1280, 320]) {
        await page.setViewportSize({ width, height: 812 });
        const toggle = button('Preview withdrawal');
        await expect(toggle).toBeEnabled();
        await toggle.press('Enter');
        await expect(button('Close preview')).toHaveAttribute(
          'aria-expanded',
          'true',
        );
        await expect(page.getByText(/No other path connects/)).toBeVisible();
        await expect(
          page.getByRole('row', { name: /Annotation with no clear subject/ }),
        ).toContainText('Hold privately');
        await expect(
          page.getByRole('row', { name: /Unrelated edit/ }),
        ).toContainText('Keep on the original profile');
        await expect(
          page.getByRole('row', { name: /Martha Reid lived at 7 Sample Lane/ }),
        ).toContainText('Residence register, entry 42');
        await expect(page.getByText(/Reopen for review/)).toHaveCount(4);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        const reason = page.getByLabel('Reason for withdrawal');
        await reason.fill('Keep this draft while comparing records.');
        await button('Check for changes').click();
        await expect(
          page.getByText(/The reviewed evidence is current/),
        ).toBeVisible();
        await expect(reason).toBeInViewport();
        await button('Close preview').click();
        await expect(page.getByText(/No other path connects/)).toHaveCount(0);
        await expect(toggle).toBeFocused();
        await expect(toggle).toBeInViewport();
        await toggle.press('Enter');
        await expect(reason).toHaveValue(
          'Keep this draft while comparing records.',
        );
        await button('Close preview').press('Enter');
      }
      await button('Preview withdrawal').click();
      await page.route(
        '**/*_serverFn*/*',
        async (route) => {
          const body = route.request().postData();
          if (!body?.includes('checkWithdrawal')) return route.fallback();
          const response = await route.fetch({
            postData: body.replace(/[0-9a-f]{64}/, '0'.repeat(64)),
          });
          expect(await response.json()).toMatchObject({ status: 'stale' });
          return route.fulfill({ response });
        },
        { times: 1 },
      );
      await button('Check for changes').click();
      await expect(
        page.getByText(/Evidence changed\. Review the new comparison/),
      ).toBeFocused();
      await expect(button('Preview withdrawal')).toBeEnabled();
    });
    await test.step('recover a committed withdrawal after a lost response', async () => {
      await button('Preview withdrawal').click();
      await expect(button('Confirm withdrawal')).toBeDisabled();
      await page
        .getByLabel('Reason for withdrawal')
        .fill('The household and directory describe different people.');
      let lost = false;
      await page.route('**/*_serverFn*/*', async (route) => {
        if (lost || !route.request().postData()?.includes('withdrawIdentity'))
          return route.fallback();
        const response = await route.fetch();
        expect(await response.json()).toMatchObject({ status: 'applied' });
        expect(await response.text()).not.toContain('Which name belongs');
        lost = true;
        return route.abort();
      });
      await button('Confirm withdrawal').press('Enter');
      await expect(button('Try again')).toBeInViewport();
      await expect(page.getByText(/Which name belongs/)).toHaveCount(0);
      await button('Try again').click();
      await expect(page.getByText(/Withdrawal recorded/)).toBeFocused();
      await expect(
        page.getByRole('heading', { name: 'Link withdrawn' }),
      ).toBeInViewport();
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.reload();
        await expect(
          page.getByRole('heading', { name: 'Link withdrawn' }),
        ).toBeVisible();
        await expect(page.getByText(/Needs review\./)).toHaveCount(4);
        await expect(page.getByText(/employment claim lost/)).toHaveCount(2);
        await expect(
          page.getByRole('row', { name: /Passage about work/ }),
        ).toContainText('independent support');
        await expect(page.getByText(/Held privately/)).toBeVisible();
        await expect(
          page.getByText(/combined reference is unresolved/),
        ).toBeVisible();
        await expect(button('Preview withdrawal')).toHaveCount(0);
        await expect(button('Approve exercise link')).toHaveCount(0);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    });
    await expect(page.getByText(/Inspected ·/)).toHaveCount(1);
    await expect(page.getByText(/No independent review/)).toHaveCount(2);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await test.step('resume a blocked register search without losing the first attempt', async () => {
      const logs = page.getByText('Log a search or inspection', {
        exact: true,
      });
      await logs.first().click();
      const options = page.getByLabel('Search attempt').first();
      await options.selectOption('license');
      await button('Save attempt').click();
      const gaps = page.getByText(/Coverage gap remains open/);
      await expect(gaps).toHaveCount(1);
      await expect(page.getByRole('listitem').filter({ has: gaps })).toHaveCSS(
        'border-inline-start-width',
        '2px',
      );
      await button('Sign out').click();
      await signIn();
      await page.getByRole('link', { name: 'Reed tree' }).click();
      await expect(gaps).toHaveCount(1);
      await page.setViewportSize({ width: 320, height: 812 });
      await logs.first().click();
      await options.selectOption('license');
      await button('Save attempt').click();
      await expect(gaps).toHaveCount(2);
      const tip = page.getByText('How can I follow up on this result?').first();
      await tip.press('Enter');
      await expect(page.getByText(/Ask the archive/)).toBeVisible();
      await options.selectOption('partnershipEmpty');
      await button('Save attempt').click();
      await expect(page.getByText(/Partial coverage only/)).toBeVisible();
      await tip.press('Enter');
      await expect(page.getByText(/An index can skip/)).toBeVisible();
      await expect(page.getByText(/Ask the archive/)).toHaveCount(0);
      await expect(
        page
          .locator('li')
          .filter({ hasText: 'Cedar Quay Goods / 18 Example Row' })
          .locator('time'),
      ).toHaveCount(3);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });
    const alternate = await browser.newContext({
      locale: 'fr-FR',
      hasTouch: true,
      viewport: { width: 375, height: 812 },
      timezoneId: 'Pacific/Honolulu',
      storageState: await page.context().storageState(),
    });
    try {
      const local = await alternate.newPage();
      await local.goto(page.url());
      await local
        .getByText('Log a search or inspection', { exact: true })
        .first()
        .tap();
      const attempts = local.getByRole('combobox', {
        name: 'Search attempt',
      });
      await expect(attempts).toHaveAccessibleName('Search attempt');
      await attempts.selectOption('partnership');
      await expect(
        local.getByRole('button', { name: 'Save attempt' }),
      ).toBeEnabled();
      await expect(local.getByText(/Coverage gap remains open/)).toHaveCount(2);
      await local
        .getByText('Log a search or inspection', { exact: true })
        .first()
        .tap();
      await local.getByRole('button', { name: 'View cited page' }).last().tap();
      await expect(local.getByRole('dialog')).toContainText('M. Reed, clerk');
      await local.getByRole('button', { name: 'Back to reading' }).tap();
      await expect(local.getByRole('dialog')).toHaveCount(0);
      await expect(
        local.getByText(/1904 · Gregorian · Year only/),
      ).toBeVisible();
      await expect(local.getByText(/M\. Reed · English · Latin/)).toBeVisible();
      await expect(
        local.getByText(/Two citations share one origin/),
      ).toBeVisible();
    } finally {
      await alternate.close();
    }
    await test.step('review a private argument, recover a lost decision and defer the other claims', async () => {
      const privateText =
        'Only the directory directly lists employment. Check the long name ' +
        'Reed'.repeat(48) +
        '.';
      await page.getByLabel('Why does the evidence').fill(privateText);
      const help = page.getByText('What is a research argument?');
      await help.click();
      await expect(page.getByText(/It’s your explanation/)).toBeVisible();
      await help.click();
      await expect(page.getByLabel('Why does the evidence')).toHaveValue(
        privateText,
      );
      await expect(button('Save private draft')).toBeDisabled();
      await page
        .getByLabel('Explain the name conflict')
        .fill(
          'The index expands an initial. The household may be someone else.',
        );
      await button('Save private draft').click();
      await expect(button('Accept clerk only')).toBeDisabled();
      await button('Sign out').click();
      await signIn();
      await page.getByRole('link', { name: 'Reed tree' }).press('Enter');
      await expect(page.getByText(privateText)).toBeVisible();
      await expect(page.getByText('Where you left off')).toHaveCount(0);
      await expect(
        page.locator('dd').filter({ hasText: 'Business license register' }),
      ).toHaveCount(1);
      await expect(
        page.getByText(/Derived index · not independent/),
      ).toBeVisible();
      await expect(
        page.getByText(
          /An inaccessible register supplies no negative evidence/,
        ),
      ).toBeVisible();
      await page.setViewportSize({ width: 320, height: 750 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page
        .getByText('Log a search or inspection', { exact: true })
        .first()
        .click();
      await page.getByLabel('Search attempt').first().selectOption('license');
      await button('Save attempt').first().click();
      await expect(
        page.getByText(/Evidence changed. Review the current sources/),
      ).toBeVisible();
      await expect(button('Accept clerk only')).toHaveCount(0);
      await button('Revise argument').click();
      await expect(page.getByLabel('Why does the evidence')).toHaveValue(
        privateText,
      );
      await page
        .getByLabel('Why does the evidence')
        .fill(
          'Only the directory directly lists employment. The index derives from that page.',
        );
      await button('Save private draft').click();
      await expect(button('Accept clerk only')).toBeDisabled();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page
        .getByLabel('Reason for your decision')
        .fill('The occupation is explicit on page 118.');
      let lostDecision = false;
      await page.route('**/*_serverFn*/*', async (route) => {
        if (
          lostDecision ||
          !route.request().postData()?.includes('decideArgument')
        )
          return route.fallback();
        const response = await route.fetch();
        expect(await response.json()).toMatchObject({ status: 'applied' });
        lostDecision = true;
        return route.abort();
      });
      await button('Accept clerk only').press('Enter');
      await expect(button('Try again')).toBeVisible();
      await button('Try again').click();
      await expect(
        page.getByText('Supported occupation · clerk', { exact: true }),
      ).toBeVisible();
      await page.reload();
      await expect(
        page.getByText('The occupation is explicit on page 118.'),
      ).toBeVisible();
      await expect(
        page.getByText(/Identity and ownership stay deferred/),
      ).toBeVisible();
      await expect(button('Accept clerk only')).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });
    await test.step('preview privately, issue once and print the cited edition', async () => {
      const panel = page.locator('.edition-panel');
      await button('Preview edition').click();
      const sheet = panel.locator('.edition-sheet');
      await expect(sheet).toContainText('Business license register');
      await expect(sheet).toContainText(
        'Only the directory directly lists employment.',
      );
      await expect(sheet).toContainText('M. Reed, clerk');
      await expect(sheet).not.toContainText('Reed'.repeat(48));
      await expect(sheet).not.toContainText(
        /Held privately|Who owned the mill|Mixed narrative|Dependent story/,
      );
      await expect(sheet).toContainText('Identity uncertain');
      await expect(sheet).toContainText('Partnership filings', {
        ignoreCase: true,
      });
      await expect(sheet.locator('footer li')).toHaveCount(4);
      await expect(sheet.locator('footer li').nth(0)).toContainText(
        'Directory, page 118',
      );
      await expect(sheet.locator('footer li').nth(1)).toContainText(
        'Index, entry 17',
      );
      await expect(sheet).toContainText('Both references trace to one origin');
      await expect(sheet).toContainText('Ownership remains unresolved');
      await expect(sheet).not.toContainText(/Martha (Reid )?worked as a clerk/);
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(
          await sheet.evaluate(
            (node) =>
              node.scrollWidth <= node.clientWidth &&
              document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
      await sheet
        .getByRole('link', {
          name: 'Reference 3 · Directory, page 118',
          exact: true,
        })
        .press('Enter');
      await expect(sheet.locator('footer li').nth(2)).toBeFocused();
      await expect(sheet.locator('footer li').nth(2)).toBeInViewport();
      await sheet
        .getByRole('link', { name: 'Return to passage 3' })
        .press('Enter');
      await expect(
        sheet.getByRole('link', {
          name: 'Reference 3 · Directory, page 118',
          exact: true,
        }),
      ).toBeFocused();
      await expect(button('Read edition')).toHaveCount(0);
      await expect(button('Save PDF (Letter)')).toHaveCount(0);
      await expect(button('Print issued edition')).toHaveCount(0);
      await expect(button('Save HTML edition')).toHaveCount(0);
      await page.addInitScript(() => {
        window.print = () => {
          document.documentElement.dataset.printed = 'true';
        };
      });
      await button('Approve and issue').click();
      await expect(page.getByRole('status')).toContainText('Edition issued');
      await page.reload();
      await expect(panel.locator('details')).toHaveCount(1);
      await panel.locator('summary').click();
      const assets: string[] = [];
      page.context().on('request', (request) => {
        if (/\.(wasm|ttf)$/.test(request.url())) assets.push(request.url());
      });
      const read = button('Read edition');
      await read.press('Enter');
      const modal = page.getByRole('dialog', {
        name: 'Private research report',
      });
      await expect(modal).toBeVisible();
      const reading = modal.locator('iframe').contentFrame();
      await expect(reading.getByRole('heading', { level: 1 })).toHaveText(
        title,
      );
      const notes = reading.locator('footer li');
      await expect(notes).toHaveCount(4);
      for (const [i, note] of (await notes.all()).entries()) {
        const citation = reading.getByRole('link', {
          name: new RegExp('^Reference ' + (i + 1) + ' ·'),
        });
        await citation.press('Enter');
        await expect(note).toBeFocused();
        await note
          .getByRole('link', { name: /Return to passage/ })
          .press('Enter');
        await expect(citation).toBeFocused();
      }
      await page.keyboard.press('Escape');
      await expect(modal).toHaveCount(0);
      await expect(read).toBeFocused();
      expect(assets).toEqual([]);
      const engine = '**/forme_bg*.wasm';
      await page.route(engine, (route) => route.abort());
      await button('Save PDF (Letter)').click();
      await expect(panel).toContainText('PDF unavailable');
      await page.unroute(engine);
      const saved = page.waitForEvent('download');
      await button('Save HTML edition').click();
      const file = test.info().outputPath('reed.html');
      await (await saved).saveAs(file);
      expect(readFileSync(file, 'utf8')).not.toMatch(
        /<script|127\.0\.0\.1|localhost|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}/i,
      );
      const reader = await page.context().newPage();
      await reader.goto(pathToFileURL(file).href);
      await expect(reader).toHaveTitle('Private research report');
      await expect(reader.locator('html')).toHaveAttribute('lang', 'en-US');
      await expect(reader.getByRole('heading', { level: 1 })).toHaveCount(1);
      const paper = reader.getByRole('main');
      await expect(paper).toContainText('Private · Only you');
      await expect(paper).toContainText('Reviewed by the researcher');
      await expect(paper).not.toContainText('Withdraw access');
      await expect(paper.getByRole('link')).toHaveCount(10);
      expect(
        await reader.evaluate(() =>
          Array.from(document.links).every(
            (a) =>
              a.getAttribute('href')?.startsWith('#') &&
              document.getElementById(a.hash.slice(1)),
          ),
        ),
      ).toBe(true);
      await reader.setViewportSize({ width: 320, height: 720 });
      const large = await reader.addStyleTag({
        content:
          'html{font-size:200%} *{line-height:1.5!important;letter-spacing:.12em;word-spacing:.16em} p{margin-bottom:2em}',
      });
      expect(
        await reader.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
      const citation = reader.getByRole('link', {
        name: 'Reference 1 · Directory, page 118',
      });
      await reader.keyboard.press('Tab');
      await expect(citation).toBeFocused();
      await reader.keyboard.press('Enter');
      await expect(reader.locator('footer li').first()).toBeFocused();
      await reader.keyboard.press('Tab');
      await expect(
        reader.getByRole('link', { name: /Return to passage 1/ }),
      ).toBeFocused();
      await reader.keyboard.press('Enter');
      await expect(citation).toBeFocused();
      const audit = await new AxeBuilder({ page: reader }).analyze();
      expect(audit.violations).toEqual([]);
      await large.evaluate((node) => node.parentNode?.removeChild(node));
      for (const format of ['Letter', 'A4']) {
        const pdf = await reader.pdf({ format, tagged: true, outline: true });
        writeFileSync(test.info().outputPath(`reed-${format}.pdf`), pdf);
        const raw = pdf.toString('latin1');
        expect(raw.match(/\/Type\s*\/Page\b/g)?.length).toBeGreaterThan(1);
        for (const tag of [
          '/StructTreeRoot',
          '/Outlines',
          '/Lang (en-US)',
          '/S /H1',
          '/S /Link',
        ])
          expect(raw.includes(tag), tag).toBe(true);
        expect(/\/Author\b|127\.0\.0\.1|file:\/\//.test(raw)).toBe(false);
      }
      await reader.close();
      await button('Print issued edition').click();
      const frame = page.locator('iframe[title="Private research report"]');
      const printed = frame.contentFrame().locator('html');
      await expect(printed).toHaveAttribute('data-printed', 'true');
      expect(
        await printed.evaluate(
          (node) =>
            '<!doctype html>' +
            node.outerHTML.replace(' data-printed="true"', ''),
        ),
      ).toEqual(readFileSync(file, 'utf8'));
      await frame.evaluate((node) =>
        (node as HTMLIFrameElement).contentWindow!.dispatchEvent(
          new Event('afterprint'),
        ),
      );
      await expect(frame).toHaveCount(0);
      for (const size of ['Letter', 'A4']) {
        const ready = page.waitForEvent('download', { timeout: 10000 });
        await button('Save PDF (' + size + ')').press('Enter');
        const path = test.info().outputPath('forme-' + size + '.pdf');
        await (await ready).saveAs(path);
        const raw = readFileSync(path, 'latin1');
        await checkCitationLinks(path);
        expect(raw.startsWith('%PDF-')).toBe(true);
        expect(raw).toContain('/StructTreeRoot');
        expect(raw).not.toMatch(/127\.0\.0\.1|file:\/\//);
      }
      expect(assets.some((url) => url.includes('forme_bg'))).toBe(true);
      expect(assets.some((url) => /NotoSansSC|Amiri/.test(url))).toBe(false);
      let checks = 0;
      let leaked = false;
      page.once('download', () => {
        leaked = true;
      });
      await page.route('**/*_serverFn*/*', (route) =>
        ++checks === 2 ? route.abort() : route.fallback(),
      );
      await button('Save PDF (A4)').click();
      await expect.poll(() => checks).toBe(2);
      await expect(button('Save PDF (A4)')).toHaveCount(0);
      expect(leaked).toBe(false);
      await page.reload();
      await page.getByRole('link', { name: 'Reed tree' }).press('Enter');
    });
    await test.step('resume the reviewed question and filter private searches by keyboard', async () => {
      await button('Sign out').press('Enter');
      await expect(page.getByLabel('Fictional owner password')).toBeVisible();
      expect(await page.content()).not.toContain('Cedar Quay Goods');
      await signIn();
      await page.setViewportSize({ width: 320, height: 800 });
      const reed = page.getByRole('link', { name: 'Reed tree' });
      await reed.press('Enter');
      const heading = page.getByRole('heading', { name: title });
      await expect(heading).toBeFocused();
      await expect(
        page.getByRole('heading', { name: 'What to try next' }),
      ).toBeInViewport();
      const resume = page.getByRole('region', { name: 'Where you left off' });
      await expect(
        resume.getByText(/Check alternate spellings/),
      ).toBeInViewport({ ratio: 1 });
      for (const text of [
        'Directory, page 118 lists M. Reed as a clerk',
        'Who was M. Reed? Did they own the store?',
        'What to try next',
        'Cedar Quay Goods · 18 Example Row',
        'Business license register',
        'Manual research only',
        'semantic search are unavailable',
        'Access blocked',
        'Request the volume again',
        'Partnership filings',
        'Check alternate spellings',
      ])
        await expect(resume).toContainText(text);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.keyboard.press('Tab');
      await expect(button('Review search history')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(button('View directory')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(directory).toBeFocused();
      await expect(directory).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(button('Back to summary').first()).toBeFocused();
      await page.keyboard.press('Enter');
      const summaryHeading = resume.getByRole('heading', {
        name: 'Where you left off',
      });
      await expect(summaryHeading).toBeFocused();
      await button('View report').click();
      const report = page.getByRole('heading', { name: 'Cited print edition' });
      await expect(report).toBeFocused();
      await expect(report).toBeInViewport();
      await page.keyboard.press('Shift+Tab');
      await expect(button('Back to summary').last()).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(summaryHeading).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(button('Review search history')).toBeFocused();
      await expect(button('Review search history')).toBeInViewport();
      const captureResume = async (width: number) => {
        await page.setViewportSize({ width, height: 800 });
        return resume.screenshot({
          path: test.info().outputPath(`reed-resume-${width}.png`),
          animations: 'disabled',
        });
      };
      const narrow = await captureResume(320);
      await captureResume(1280);
      await page.setViewportSize({ width: 320, height: 800 });
      const restored = await resume.screenshot({ animations: 'disabled' });
      expect(restored.equals(narrow)).toBe(true);
      await page.keyboard.press('Enter');
      const filter = page.getByRole('searchbox', {
        name: /Directory, page 118/,
      });
      await expect(filter).toBeFocused();
      await expect(filter).toBeInViewport();
      const location = page.url();
      await page.keyboard.type('unlisted term');
      await expect(
        page.getByText('No searches match this filter.'),
      ).toBeVisible();
      await filter.fill('CEDAR QUAY');
      const results = page
        .locator('li')
        .filter({ hasText: 'Cedar Quay Goods / 18 Example Row' });
      await expect(results).toHaveCount(4);
      await filter.fill('license register');
      await expect(results).toHaveCount(3);
      await expect(results.first()).toContainText('no pages examined');
      expect(page.url()).toBe(location);
      await page.getByRole('link', { name: 'New question' }).press('Enter');
      await field.fill('Another private lead');
      await expect(page.getByRole('status')).toContainText(
        'available for recovery',
      );
      await page.goBack();
      await expect(heading).toBeFocused();
      const advice = resume.getByText('What you checked and how to follow up');
      await advice.press('Enter');
      await expect(resume.getByText(/Ask the archive/)).toBeVisible();
      await expect(resume.getByText(/An index can skip/)).toBeVisible();
      await expect(resume.getByText(/Request the original filing/)).toHaveCount(
        0,
      );
      await advice.press('Enter');
      await expect(filter).toHaveValue('');
      await expect(resume).toBeVisible();
      await page.goForward();
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('Another private lead');
      await expect(page.getByText(/Draft restored/)).toHaveCount(1);
      expect(writes).toHaveLength(4);
      await field.fill('');
      await reed.press('Enter');
      await expect(resume).toBeVisible();
      await page.setViewportSize({ width: 1280, height: 800 });
    });
    await test.step('keep the checkpoint and citation when image decoding fails', async () => {
      const heading = await page
        .locator('article img')
        .first()
        .locator('..')
        .getByRole('heading', { level: 4 })
        .innerText();
      let reads = 0;
      await page.route('**/*_serverFn*/*', async (route) => {
        if (!route.request().postData()?.includes('readQuestion'))
          return route.fallback();
        reads++;
        if (reads === 2) return route.abort();
        if (reads > 2) return route.fallback();
        const response = await route.fetch();
        const result = await response.json();
        result.question.evidence.find(
          (item: { source?: unknown }) => item.source,
        ).source.content = btoa('invalid image');
        return route.fulfill({ response, json: result });
      });
      await page.reload();
      await expect(page.getByText(/The image couldn’t load/)).toBeVisible();
      await expect(
        page.getByRole('heading', { name: heading, exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('region', { name: 'Where you left off' }),
      ).toContainText('Partnership filings');
      await button('Retry image').click();
      await expect(button('Retry image')).toBeEnabled();
      await expect(
        page.getByRole('heading', { name: heading, exact: true }),
      ).toBeVisible();
      await button('Retry image').click();
      await expect(page.locator('article img')).toHaveCount(2);
      expect(reads).toBe(3);
      const image = page.locator('article img').first();
      await expect
        .poll(() =>
          image.evaluate((node) => (node as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      expect(outside).toEqual([]);
      expect(await inventory(page)).toEqual([url + '/offline.html']);
    });
    await test.step('resume manually in a clean browser without offline support', async () => {
      const session = await browser.newContext({ serviceWorkers: 'block' });
      try {
        const manual = await session.newPage();
        await manual.goto(url + '/dashboard');
        await manual.getByLabel('Fictional owner password').fill(password);
        await manual.getByRole('button', { name: 'Sign in' }).click();
        await manual.getByRole('link', { name: 'Reed tree' }).click();
        const checkpoint = manual.getByRole('region', {
          name: 'Where you left off',
        });
        await expect(checkpoint).toContainText('Business license register');
        await expect(checkpoint).toContainText('Partnership filings');
        await expect(checkpoint).toContainText('Manual research only');
        expect(await inventory(manual)).toEqual([]);
        await manual.getByRole('button', { name: 'Sign out' }).click();
        await expect(
          manual.getByLabel('Fictional owner password'),
        ).toBeVisible();
      } finally {
        await session.close();
      }
    });
    const returning = await page.context().newPage();
    await returning.goto(page.url());
    await expect(returning.getByText('Where you left off')).toBeVisible();
    await returning.getByRole('link', { name: 'New question' }).press('Enter');
    await expect(
      returning.getByLabel('Research question for the Reed tree'),
    ).toBeEditable();
    await button('Withdraw access').first().click();
    await expect(page.getByRole('alert')).toContainText('Remove this copy');
    let withdrew = false;
    await page.route('**/*_serverFn*/*', async (route) => {
      if (withdrew || !route.request().postData()?.includes('withdrawn'))
        return route.fallback();
      const response = await route.fetch();
      expect(await response.json()).toMatchObject({ status: 'applied' });
      withdrew = true;
      return route.abort();
    });
    await button('Withdraw access').first().click();
    await expect(button('Try again')).toBeVisible();
    expect(await page.content()).not.toContain('Study room copy');
    await expect(page.locator('article img')).toHaveCount(1);
    await button('Try again').click();
    await expect(page.getByRole('status')).toContainText(
      'Source history updated',
    );
    await expect(directory).toHaveCount(0);
    await expect(page.getByText('Private research argument')).toHaveCount(0);
    await expect(page.locator('.edition-panel')).toHaveCount(0);
    await returning.goBack();
    await expect(returning.getByRole('heading', { name: title })).toBeFocused();
    await returning.keyboard.press('ControlOrMeta+z');
    await expect(returning.getByText('Where you left off')).toHaveCount(0);
    await expect(returning.locator('body')).not.toContainText(
      'Cedar Quay Goods',
    );
    await expect(
      returning.getByRole('searchbox', { name: /Directory, page 118/ }),
    ).toHaveCount(0);
    await returning.close();
    expect(await page.content()).not.toContain(
      'Only the directory directly lists employment.',
    );
    await page.reload();
    await expect(index).toBeVisible();
    await expect(page.getByText(/Independence unknown/)).toBeVisible();
    await expect(
      page.getByText(/Mary Reed, clerk|Cedar Quay Goods/),
    ).toHaveCount(0);
    await expect(page.locator('article img')).toHaveCount(1);
    expect(await page.content()).not.toContain(bytes.toString('base64'));
    expect(await page.content()).not.toContain('Study room copy');
    await context.fill('Another directory copy');
    await file.setInputFiles(path('directory'));
    await attach.click();
    await page
      .locator('article')
      .filter({ has: directory })
      .last()
      .getByRole('button', { name: 'Record inspection' })
      .click();
    await expect(page.getByText(/Inspected ·/)).toHaveCount(1);
    await expect(page.getByText(/Independence unknown/)).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Link to inspected page/ }),
    ).toHaveCount(0);
  });
});
