import { renderToString } from 'react-dom/server';
import { Fixture } from './fixture';
export function render(query: string) {
  return renderToString(<Fixture query={query} />);
}
