import { expect, test } from '@playwright/test';

test('a response for another question never becomes the active question', async ({
  page,
}) => {
  await page.route('**/research', (route) =>
    route.fulfill({
      json: {
        status: 'read',
        question: {
          questionId: 'other',
          text: 'Unrelated private question',
          revision: 1,
          state: 'open',
          evidence: [],
          nextAction: 'none',
        },
      },
    }),
  );
  await page.goto('/?question');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(
    'Unrelated private question',
  );
});

test('a denied read exposes no question and keeps the retry scoped', async ({
  page,
}) => {
  await page.route('**/research', async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      kind: 'readQuestion',
      treeId: 'reed',
      questionId: 'Q',
    });
    await route.fulfill({ json: { status: 'denied' } });
  });
  await page.goto('/?question');
  await expect(page.getByRole('alert')).toHaveText(
    'This question is unavailable.',
  );
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Try again' })).toHaveAttribute(
    'href',
    '/dashboard?treeId=reed&questionId=Q',
  );
});
