import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { SearchPage } from './pages/SearchPage/SearchPage';
import { searchRoutes } from './search.routes';

describe('searchRoutes', () => {
  it('R1: /pesquisar carrega a página de resultados', async () => {
    const [route] = searchRoutes;

    expect(route?.path).toBe(paths.search);
    const loaded = (await (route?.lazy as () => Promise<{ Component: unknown }>)()).Component;
    expect(loaded).toBe(SearchPage);
  });
});
