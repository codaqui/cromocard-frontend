import { describe, expect, it } from 'vitest';

import { notificationsRoutes } from './notifications.routes';

describe('notificationsRoutes', () => {
  it('tem a central de notificações, as Configurações e a página de favoritos', () => {
    expect(notificationsRoutes.map(({ path }) => path)).toEqual([
      '/notificacoes',
      '/configuracoes',
      '/favoritos',
    ]);
  });

  it('carrega a central sob demanda e deixa os favoritos em construção (CCD055)', async () => {
    const [central, settings, favorites] = notificationsRoutes;
    const load = (route: typeof central) =>
      (route?.lazy as () => Promise<{ Component: unknown }>)();

    expect((await load(central)).Component).toBeTypeOf('function');
    expect((await load(settings)).Component).toBeTypeOf('function');
    expect(favorites?.lazy ?? favorites?.element ?? favorites?.Component).toBeDefined();
  });
});
