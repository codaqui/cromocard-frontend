import { createBrowserRouter, Navigate } from 'react-router';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { NotFoundPage } from '@/components/NotFoundPage/NotFoundPage';
import { adminBackofficeRoutes } from '@/features/admin';
import { authRoutes, tokenLinkRoutes } from '@/features/auth';
import { chatRoutes } from '@/features/chat';
import { catalogBackofficeRoutes, catalogCustomerRoutes, catalogRoutes } from '@/features/catalog';
import { collectionPublicRoutes, collectionRoutes } from '@/features/collection';
import { marketplaceCustomerRoutes, marketplaceRoutes } from '@/features/marketplace';
import { communityBackofficeRoutes, communityRoutes } from '@/features/community';
import { sellerRoutes } from '@/features/marketplace';
import { notificationsRoutes } from '@/features/notifications';
import { publicRoutes } from '@/features/public';
import { searchRoutes } from '@/features/search';
import { usersBackofficeRoutes, usersPublicRoutes, usersRoutes } from '@/features/users';
import { RedirectIfAuthenticated } from '@/routes/guards/RedirectIfAuthenticated';
import { RequireAuth } from '@/routes/guards/RequireAuth';
import { RequireRole } from '@/routes/guards/RequireRole';
import { paths } from '@/routes/paths';

import { AdminLayout } from './layouts/AdminLayout/AdminLayout';
import { CustomerLayout } from './layouts/CustomerLayout/CustomerLayout';
import { PublicLayout } from './layouts/PublicLayout/PublicLayout';

export const router = createBrowserRouter([
  {
    errorElement: <ErrorState />,
    children: [
      { element: <RedirectIfAuthenticated />, children: authRoutes },
      ...tokenLinkRoutes,
      {
        element: <PublicLayout />,
        children: [
          ...catalogRoutes,
          ...searchRoutes,
          ...marketplaceRoutes,
          ...usersPublicRoutes,
          ...collectionPublicRoutes,
          ...publicRoutes,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <CustomerLayout />,
            children: [...catalogCustomerRoutes, ...marketplaceCustomerRoutes, ...chatRoutes],
          },
        ],
      },
      {
        element: <RequireRole role={['CUSTOMER', 'SELLER']} />,
        children: [
          {
            element: <CustomerLayout />,
            children: [
              ...collectionRoutes,
              ...usersRoutes,
              ...notificationsRoutes,
              ...communityRoutes,
            ],
          },
        ],
      },
      {
        element: <RequireRole role="SELLER" />,
        children: [{ element: <CustomerLayout />, children: sellerRoutes }],
      },
      {
        path: paths.backoffice.root,
        element: <RequireRole role="ADMIN" />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to={paths.backoffice.dashboard} replace /> },
              ...adminBackofficeRoutes,
              ...usersBackofficeRoutes,
              ...catalogBackofficeRoutes,
              ...communityBackofficeRoutes,
            ],
          },
        ],
      },
    ],
  },
]);
