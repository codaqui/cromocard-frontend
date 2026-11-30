import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import { HomeIndex } from './HomeIndex';

vi.mock('../HomePage/HomePage', () => ({ HomePage: () => <h1>Home</h1> }));

function renderIndex(user: AuthenticatedUser | null, isRestoringSession = false) {
  return renderWithProviders({
    routes: [
      { path: paths.home, element: <HomeIndex /> },
      { path: paths.backoffice.dashboard, element: <h1>Painel</h1> },
    ],
    initialPath: paths.home,
    user,
    isRestoringSession,
  });
}

describe('HomeIndex', () => {
  it('R1: o visitante vê a Home na URL base', () => {
    renderIndex(null);

    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument();
  });

  it.each(['CUSTOMER', 'SELLER'] as const)('L9: o %s logado também vê a Home', (role) => {
    renderIndex({ id: '1', role });

    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument();
  });

  it('o administrador continua indo para o BackOffice', async () => {
    renderIndex({ id: '1', role: 'ADMIN' });

    expect(await screen.findByRole('heading', { name: 'Painel' })).toBeInTheDocument();
  });

  it('espera a sessão ser restaurada', () => {
    renderIndex(null, true);

    expect(screen.getByText('Carregando sessão…')).toBeInTheDocument();
  });
});
