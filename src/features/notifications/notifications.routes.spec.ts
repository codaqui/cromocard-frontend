import { describe, expect, it } from 'vitest';

import { notificationsRoutes } from './notifications.routes';

type LazyRoute = () => Promise<{ Component: { name: string } }>;

describe('notificationsRoutes', () => {
  it('tem a central, Meus Favoritos e as abas de álbuns e grupos em construção', () => {
    expect(notificationsRoutes.map(({ path }) => path)).toEqual([
      '/notificacoes',
      '/favoritos',
      '/favoritos/albuns',
      '/favoritos/grupos',
    ]);
  });

  it('carrega a central e Meus Favoritos sob demanda (CCD053, CCD056)', async () => {
    const [central, favorites] = notificationsRoutes;

    const pages = await Promise.all(
      [central, favorites].map((route) => (route?.lazy as LazyRoute)()),
    );

    expect(pages.map(({ Component }) => Component.name)).toEqual([
      'NotificationsPage',
      'FavoritesPage',
    ]);
  });
});
