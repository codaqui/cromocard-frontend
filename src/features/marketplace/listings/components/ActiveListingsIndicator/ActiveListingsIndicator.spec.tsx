import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { listingsApi } from '../../listings.api';
import { ActiveListingsIndicator } from './ActiveListingsIndicator';

vi.mock('../../listings.api', () => ({ listingsApi: { listMine: vi.fn() } }));

const meta = { page: 1, pageSize: 1, total: 86, totalPages: 86 };

function renderIndicator() {
  renderWithProviders({
    initialPath: paths.seller.overview,
    routes: [
      { path: paths.seller.overview, element: <ActiveListingsIndicator /> },
      { path: paths.seller.listings, element: <h1>Meus Anúncios</h1> },
    ],
  });
}

describe('ActiveListingsIndicator', () => {
  it('R11: mostra os ativos e os pausados e esgotados do vendedor', async () => {
    vi.mocked(listingsApi.listMine).mockResolvedValue({
      data: [],
      meta: { ...meta, counts: { active: 86, paused: 14, soldOut: 3, activeThisWeek: 6 } },
    });
    renderIndicator();

    const link = await screen.findByRole('link', { name: /Anúncios Ativos/ });
    expect(link).toHaveTextContent('InventárioAnúncios Ativos86 cartas14 pausados • 3 esgotados');
    expect(link).toHaveAttribute('href', `${paths.seller.listings}?aba=ativos`);
  });

  it('CCD092 CA8, CA9: sem anúncios, avisa que nenhum foi publicado', async () => {
    vi.mocked(listingsApi.listMine).mockResolvedValue({
      data: [],
      meta: { ...meta, counts: { active: 0, paused: 0, soldOut: 0, activeThisWeek: 0 } },
    });
    renderIndicator();

    const link = await screen.findByRole('link', { name: /Anúncios Ativos/ });
    expect(link).toHaveTextContent('0 cartasNenhum anúncio publicado');
  });

  it('CA11: leva para Meus Anúncios', async () => {
    vi.mocked(listingsApi.listMine).mockResolvedValue({
      data: [],
      meta: { ...meta, counts: { active: 1, paused: 0, soldOut: 0, activeThisWeek: 0 } },
    });
    renderIndicator();

    await userEvent.click(await screen.findByRole('link', { name: /Anúncios Ativos/ }));

    expect(await screen.findByRole('heading', { name: 'Meus Anúncios' })).toBeInTheDocument();
  });

  it('não mostra o indicador enquanto os totais não chegam', () => {
    vi.mocked(listingsApi.listMine).mockReturnValue(new Promise(() => {}));
    renderIndicator();

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
