import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { Fragment, StrictMode } from 'react';
import { createMemoryRouter, parsePath, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { vi } from 'vitest';

import { AuthContext, type AuthContextValue } from '@/contexts/AuthContext';
import { AccessibilityProvider } from '@/features/accessibility';
import type { AuthenticatedUser } from '@/types/authenticated-user';

interface RenderWithProvidersOptions {
  routes: RouteObject[];
  initialPath: string;
  initialState?: unknown;
  user?: AuthenticatedUser | null;
  isRestoringSession?: boolean;
  hasSignedOut?: boolean;
  signedOutRedirect?: string;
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

type AuthOptions = Pick<
  RenderWithProvidersOptions,
  'user' | 'isRestoringSession' | 'hasSignedOut' | 'signedOutRedirect' | 'signOut'
>;

function authValueFor(options: AuthOptions): AuthContextValue {
  return {
    user: options.user ?? null,
    isRestoringSession: options.isRestoringSession ?? false,
    hasSignedOut: options.hasSignedOut ?? false,
    signedOutRedirect: options.signedOutRedirect,
    signIn: vi.fn(),
    signOut: options.signOut ?? vi.fn(),
  };
}

export function renderWithProviders({
  routes,
  initialPath,
  initialState,
  strict = false,
  ...auth
}: RenderWithProvidersOptions) {
  const router = memoryRouterFor(routes, initialPath, initialState);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  const Mode = strict ? StrictMode : Fragment;

  render(
    <Mode>
      <QueryClientProvider client={queryClient}>
        <AuthContext value={authValueFor(auth)}>
          <RoutedApp router={router} />
        </AuthContext>
      </QueryClientProvider>
    </Mode>,
  );

  return router;
}
