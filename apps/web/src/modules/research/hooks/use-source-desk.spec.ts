import { expect, test } from '@playwright/test';
import type { Question } from '@folkledger/contracts';

test('an unconfirmed attachment keeps its inputs and retries once with the same ID', async ({
  page,
}) => {
  const question: Question = {
    questionId: 'Q',
    text: 'Who lived here?',
    revision: 1,
    state: 'open',
    evidence: [],
    manageSources: true,
    nextAction: 'attachEvidence',
  };
  const writes: unknown[] = [];
  await page.route('**/research', async (route) => {
    const data = route.request().postDataJSON();
    if (data.kind === 'readQuestion')
      return route.fulfill({ json: { status: 'read', question } });
    writes.push(data);
    return route.fulfill({
      json: {
        status: 'alreadyApplied',
        operationId: writes.length === 1 ? 'unrelated' : data.operationId,
        question,
      },
    });
  });
  await page.goto('/?question');
  await page
    .getByLabel('Study file', { exact: true })
    .setInputFiles('../../docs/specs/fixtures/reed-directory.svg');
  const acquisition = page.getByLabel('Where did you get this copy?');
  await acquisition.fill('Study room');
  const attach = page.getByRole('button', { name: 'Attach verified copy' });
  await attach.click();
  await expect(page.getByRole('status')).toContainText('Save not confirmed');
  await expect(attach).toBeDisabled();
  await expect(acquisition).toHaveValue('Study room');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('status')).toContainText(
    'Source history updated',
  );
  await expect(acquisition).toHaveValue('');
  expect(writes[0]).toMatchObject({
    kind: 'attachSource',
    acquisition: 'Study room',
    operationId: expect.any(String),
  });
  expect(writes).toEqual([writes[0], writes[0]]);
});
