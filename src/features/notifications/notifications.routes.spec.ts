import { describe, expect, it } from 'vitest';

import { notificationsRoutes } from './notifications.routes';

type LazyRoute = () => Promise<{ Component: { name: string } }>;

describe('notificationsRoutes', () => {
  it('tem a central, as Configurações e Meus Favoritos com as abas de álbuns e de grupos', () => {
    expect(notificationsRoutes.map(({ path }) => path)).toEqual([
      '/notificacoes',
      '/configuracoes',
      '/favoritos',
      '/favoritos/albuns',
      '/favoritos/grupos',
    ]);
  });

  it('carrega a central, as Configurações e as abas Cartas, Álbuns e Grupos sob demanda (CCD053, CCD051, CCD056, CCD055, CCD057)', async () => {
    const pages = await Promise.all(
      notificationsRoutes.map((route) => (route.lazy as LazyRoute)()),
    );

    expect(pages.map(({ Component }) => Component.name)).toEqual([
      'NotificationsPage',
      'NotificationSettingsPage',
      'FavoritesPage',
      'FavoriteAlbumsPage',
      'FavoriteGroupsPage',
    ]);
  });
});
