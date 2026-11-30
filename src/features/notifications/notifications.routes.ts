import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const notificationsRoutes: RouteObject[] = [
  {
    path: paths.notifications,
    lazy: async () => {
      const { NotificationsPage } = await import('./pages/NotificationsPage/NotificationsPage');
      return { Component: NotificationsPage };
    },
  },
  {
    path: paths.settings,
    lazy: async () => {
      const { NotificationSettingsPage } =
        await import('./pages/NotificationSettingsPage/NotificationSettingsPage');
      return { Component: NotificationSettingsPage };
    },
  },
  {
    path: paths.favorites,
    lazy: async () => {
      const { FavoritesPage } = await import('./pages/FavoritesPage/FavoritesPage');
      return { Component: FavoritesPage };
    },
  },
  {
    path: paths.favoriteAlbums,
    lazy: async () => {
      const { FavoriteAlbumsPage } = await import('./pages/FavoriteAlbumsPage/FavoriteAlbumsPage');
      return { Component: FavoriteAlbumsPage };
    },
  },
  underConstructionRoute({
    path: paths.favoriteGroups,
    title: 'Grupos favoritos',
    story: 'CCD057',
  }),
];
