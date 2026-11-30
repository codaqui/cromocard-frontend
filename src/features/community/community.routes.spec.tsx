import { screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';

import { preloadLazyRoutes } from '@/test/preloadLazyRoutes';
import { renderWithProviders } from '@/test/renderWithProviders';

import { communityBackofficeRoutes, communityRoutes } from './community.routes';

type LazyRoute = () => Promise<{ Component: { name: string } }>;

const renderAt = (initialPath: string) =>
  renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath,
    routes: communityRoutes,
  });

describe('communityRoutes', () => {
  beforeAll(() => preloadLazyRoutes(communityRoutes));

  it('CCD057 R13: /comunidades/:id mostra o "Em construção" do chat do grupo até a CCD044', async () => {
    renderAt('/comunidades/g1');

    expect(await screen.findByRole('heading', { name: 'Chat do grupo' })).toBeVisible();
    expect(screen.getByText('Em construção')).toBeVisible();
    expect(screen.getByText('Esta tela chega com a user story CCD044.')).toBeVisible();
  });

  it('/comunidades continua com o "Em construção" da listagem (CCD039)', async () => {
    renderAt('/comunidades');

    expect(await screen.findByRole('heading', { name: 'Comunidades' })).toBeVisible();
    expect(screen.getByText('Esta tela chega com a user story CCD039.')).toBeVisible();
  });
});

describe('communityBackofficeRoutes', () => {
  it('carrega a gestão de comunidades do BackOffice sob demanda', async () => {
    const [admin] = communityBackofficeRoutes;

    const { Component } = await (admin?.lazy as LazyRoute)();

    expect(admin?.path).toBe('/backoffice/communities');
    expect(Component.name).toBe('CommunityAdminPage');
  });
});
