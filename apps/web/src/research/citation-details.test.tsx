import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { historicalView } from '@folkledger/core';
import { HistoricalDetails } from './citation-details';

test('the source form remains beside disputed conversions and search alternatives', () => {
  const view = historicalView(
    {
      name: 'Élie Test',
      language: 'fr',
      script: 'Latn',
      calendar: 'Julian',
      date: '12 février 1701/02',
      precision: 'dual',
      identity: 'disputed',
      place: 'Ancienne Paroisse',
    },
    'en-US',
    { aliases: ['Eli Test'], places: ['New Parish'], dates: ['1701', '1702'] },
  );
  const output = renderToStaticMarkup(<HistoricalDetails view={view} />);
  for (const value of [
    'Élie Test',
    'Eli Test',
    '12 février 1701/02',
    'Julian',
    'Ancienne Paroisse',
    'New Parish',
    'review required',
    'Identity disputed',
    '1701 / 1702',
  ])
    expect(output).toContain(value);
});
