import type { ReactElement } from 'react';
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
});

describe('catalogRoutes', () => {
  it('carrega o perfil público da carta em /cartas/:id', async () => {
    const route = catalogRoutes.find(({ path }) => path === paths.cardProfile);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('CardProfilePage');
  });

  it('deixa a página pública do álbum em construção até a CCD002', async () => {
    const route = catalogRoutes.find(({ path }) => path === paths.catalogAlbum);
    const lazy = route?.lazy as (() => Promise<{ element: ReactElement }>) | undefined;

    const loaded = await lazy?.();

    expect(paths.catalogAlbum).toBe('/catalogo/albuns/:id');
    expect(loaded?.element.props).toEqual({ title: 'Álbum', story: 'CCD002' });
  });
});
