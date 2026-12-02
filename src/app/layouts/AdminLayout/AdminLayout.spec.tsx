import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { adminBackofficeRoutes } from '@/features/admin';
import { catalogBackofficeRoutes } from '@/features/catalog';
import { communityBackofficeRoutes } from '@/features/community';
import { paths } from '@/routes/paths';
import { preloadLazyRoutes } from '@/test/preloadLazyRoutes';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AdminLayout } from './AdminLayout';

const routes = [
  {
    element: <AdminLayout />,
    children: [
      ...adminBackofficeRoutes,
      ...catalogBackofficeRoutes,
      ...communityBackofficeRoutes,
      { path: paths.backoffice.users, element: <h1>Usuários</h1> },
    ],
  },
  { path: paths.home, element: <p>Área pública</p> },
];

function renderBackoffice(initialPath: string = paths.backoffice.dashboard) {
  return renderWithProviders({ routes, initialPath, user: { id: '1', role: 'ADMIN' } });
}

describe('AdminLayout', () => {
  beforeAll(() => preloadLazyRoutes(routes), 30_000);

  it('CA1: mostra os 10 módulos oficiais, com Pedidos e pagamentos entre Catálogo e Comunidades', async () => {
    renderBackoffice();

    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });
    expect(
      within(menu)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      'Dashboard',
      'Usuários',
      'Notificação',
      'Catálogo',
      'Pedidos e pagamentos',
      'Comunidades',
      'Relatórios',
      'Solicitações',
      'Logs',
      'Configurações',
    ]);
  });

  it('abre o Dashboard Gerencial', async () => {
    renderBackoffice();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Visão Executiva & Gerencial' }),
    ).toBeInTheDocument();
  });

  it('navega para os Logs do sistema', async () => {
    renderBackoffice();
    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });

    await userEvent.click(within(menu).getByRole('link', { name: 'Logs' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Logs do sistema' }),
    ).toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Logs' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('navega para a Notificação Global', async () => {
    renderBackoffice();
    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });

    await userEvent.click(within(menu).getByRole('link', { name: 'Notificação' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Notificação Global' }),
    ).toBeInTheDocument();
  });

  it('CA1: navega para Pedidos e pagamentos', async () => {
    renderBackoffice();
    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });

    await userEvent.click(within(menu).getByRole('link', { name: 'Pedidos e pagamentos' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Pedidos e pagamentos' }),
    ).toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Pedidos e pagamentos' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('navega para a Fila de Solicitações', async () => {
    renderBackoffice();
    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });

    await userEvent.click(within(menu).getByRole('link', { name: 'Solicitações' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Fila de Solicitações' }),
    ).toBeInTheDocument();
  });

  it('navega para as Configurações Globais', async () => {
    renderBackoffice();
    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });

    await userEvent.click(within(menu).getByRole('link', { name: 'Configurações' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Configurações Globais' }),
    ).toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Configurações' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('navega para Exportar Relatórios', async () => {
    renderBackoffice();
    const menu = await screen.findByRole('navigation', { name: 'Módulos oficiais' });

    await userEvent.click(within(menu).getByRole('link', { name: 'Relatórios' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Exportar Relatórios' }),
    ).toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Relatórios' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('CA15: o Sair encerra a sessão e volta para a área pública', async () => {
    const signOut = vi.fn();
    const router = renderWithProviders({
      routes,
      initialPath: paths.backoffice.dashboard,
      user: { id: '1', role: 'ADMIN' },
      signOut,
    });

    await userEvent.click(await screen.findByRole('button', { name: /Administrador/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));

    expect(signOut).toHaveBeenCalledOnce();
    expect(await screen.findByText('Área pública')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(paths.home);
  });
});
