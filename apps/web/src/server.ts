import { createServerEntry } from '@tanstack/react-start/server-entry';
import { render } from './handle.server';

export default createServerEntry({ fetch: render });
