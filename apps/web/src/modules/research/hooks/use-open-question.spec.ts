import { expect, test } from '@playwright/test';

test('a restored submission retries the same operation and preserves the text', async ({
  page,
}) => {
  const writes: unknown[] = [];
  await page.route('**/research', async (route) => {
    writes.push(route.request().postDataJSON());
    await route.fulfill({ status: 503 });
  });
  await page.goto('/?draft');
  const input = page.getByRole('textbox');
  await expect(input).toBeEditable();
  await expect(input).toHaveAttribute('maxlength', '4096');
  await input.fill('Who lived here?');
  await expect(page.getByRole('status')).toContainText(
    'available for recovery',
  );
  await page.getByRole('button', { name: 'Open question' }).click();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeEnabled();
  await page.reload();
  await expect(input).toHaveValue('Who lived here?');
  await expect(input).not.toBeEditable();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('alert')).toContainText('confirm the save');
  expect(writes[0]).toMatchObject({
    kind: 'createQuestion',
    text: 'Who lived here?',
    operationId: expect.any(String),
  });
  expect(writes).toEqual([writes[0], writes[0]]);
});
