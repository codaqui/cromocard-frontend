import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { catalogBackofficeRoutes, catalogCustomerRoutes, catalogRoutes } from './catalog.routes';

describe('catalogBackofficeRoutes', () => {
  it('carrega o catálogo do BackOffice em /backoffice/catalog', async () => {
    const route = catalogBackofficeRoutes.find(({ path }) => path === paths.backoffice.catalog);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('CatalogAdminPage');
  });
});

describe('catalogCustomerRoutes', () => {
  it('carrega a página Sugestões da comunidade em /sugestoes', async () => {
    const route = catalogCustomerRoutes.find(({ path }) => path === paths.suggestions);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('CommunitySuggestionsPage');
  });

  it('CCD023 R3: carrega a página Solicitar cadastro da carta em /cartas/solicitar', async () => {
    const route = catalogCustomerRoutes.find(({ path }) => path === paths.cardRequest);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('CardRequestPage');
  });

  it('CCD023 L17 e L18: Solicitar álbum e Minhas solicitações ficam em construção', () => {
    const routePaths = catalogCustomerRoutes.map(({ path }) => path);

    expect(routePaths).toEqual(
      expect.arrayContaining([paths.albumRequest, paths.myCatalogRequests]),
    );
  });
});

describe('catalogRoutes', () => {
  it('carrega o perfil público da carta em /cartas/:id', async () => {
    const route = catalogRoutes.find(({ path }) => path === paths.cardProfile);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('CardProfilePage');
  });

  it('CA5: carrega a página pública do álbum em /catalogo/albuns/:id', async () => {
    const route = catalogRoutes.find(({ path }) => path === paths.catalogAlbum);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('CatalogAlbumPage');
  });
});
