import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { Fragment, StrictMode } from 'react';
import { createMemoryRouter, parsePath, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { vi } from 'vitest';

import { AuthContext } from '@/contexts/AuthContext';
import { AccessibilityProvider } from '@/features/accessibility';
import type { AuthenticatedUser } from '@/types/authenticated-user';

interface RenderWithProvidersOptions {
  routes: RouteObject[];
  initialPath: string;
  initialState?: unknown;
  user?: AuthenticatedUser | null;
  isRestoringSession?: boolean;
  hasSignedOut?: boolean;
  signOut?: () => void;
  /** Renderiza dentro do `StrictMode`, que roda os efeitos duas vezes como no `npm run dev`. */
  strict?: boolean;
}

const memoryRouterFor = (routes: RouteObject[], path: string, state: unknown) =>
  createMemoryRouter(routes, {
    initialEntries: [state === undefined ? path : { ...parsePath(path), state }],
  });

function RoutedApp({ router }: { router: ReturnType<typeof createMemoryRouter> }) {
  return (
    <AccessibilityProvider>
      <RouterProvider router={router} />
    </AccessibilityProvider>
  );
}

export function renderWithProviders({
  routes,
  initialPath,
  initialState,
  user = null,
  isRestoringSession = false,
  hasSignedOut = false,
  signOut = vi.fn(),
  strict = false,
}: RenderWithProvidersOptions) {
  const router = memoryRouterFor(routes, initialPath, initialState);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  const Mode = strict ? StrictMode : Fragment;

  render(
    <Mode>
      <QueryClientProvider client={queryClient}>
        <AuthContext value={{ user, isRestoringSession, hasSignedOut, signIn: vi.fn(), signOut }}>
          <RoutedApp router={router} />
        </AuthContext>
      </QueryClientProvider>
    </Mode>,
  );

  return router;
}
