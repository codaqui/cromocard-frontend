import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { collectionApi } from '../../collection.api';
import type { CollectionSummary } from '../../collection.types';
import { CollectionHomePage } from './CollectionHomePage';

vi.mock('../../collection.api', () => ({
  collectionApi: { getSummary: vi.fn(), listCards: vi.fn(), listMyAlbums: vi.fn() },
}));

vi.mock('../../sharing/sharing.api', () => ({
  sharingApi: {
    getSharing: vi.fn().mockResolvedValue({ isPublic: false, shareLink: null, username: 'elisa' }),
  },
}));

const getSummary = vi.mocked(collectionApi.getSummary);

function summary(overrides: Partial<CollectionSummary> = {}): CollectionSummary {
  return {
    collector: { firstName: 'Elisa', memberSince: '2026-10-01' },
    activeAlbums: 4,
    averageProgress: 70.58,
    cards: { total: 264, owned: 184, missing: 80, extraCopies: 28 },
    ownedLast7Days: 18,
    estimatedValue: { amount: '34250.00', variationPercent: 14.2 },
    featuredAlbum: {
      albumId: 'album-1',
      title: 'Copa do Mundo 2026',
      coverUrl: null,
      ownedCards: 44,
      totalCards: 54,
      progressPercentage: 81.48,
    },
    ...overrides,
  };
}

function renderPage() {
  renderWithProviders({
    routes: [{ path: paths.dashboard, element: <CollectionHomePage /> }],
    initialPath: paths.dashboard,
    user: { id: 'user-1', role: 'CUSTOMER' },
  });
}

beforeEach(() => {
  getSummary.mockReset();
  vi.mocked(collectionApi.listCards).mockReturnValue(new Promise(() => undefined));
});

describe('CollectionHomePage', () => {
  it('CA1: saudação, "Colecionador desde", álbuns ativos com a média e os blocos do Início', async () => {
    getSummary.mockResolvedValue(summary());
    renderPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Olá, Elisa' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Colecionador desde out. de 2026 • 4 álbuns ativos • 70% de completude média',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Total de cartas' })).toHaveTextContent('264');
    expect(screen.getByText('Álbum em destaque: Copa do Mundo 2026')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Cartas da coleção' })).toBeInTheDocument();
  });

  it('CA10: "Editar perfil" leva ao perfil e "Compartilhar coleção" abre o modal da CCD012 (R2)', async () => {
    getSummary.mockResolvedValue(summary());
    vi.mocked(collectionApi.listMyAlbums).mockResolvedValue([]);
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Compartilhar coleção' }));
    expect(await screen.findByRole('dialog', { name: 'Compartilhar coleção' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Editar perfil' })).toHaveAttribute(
      'href',
      paths.profile,
    );
  });

  it('CA5: sem álbum, contadores zerados e "Adicionar Primeiro Álbum"', async () => {
    getSummary.mockResolvedValue(
      summary({
        activeAlbums: 0,
        averageProgress: 0,
        cards: { total: 0, owned: 0, missing: 0, extraCopies: 0 },
        estimatedValue: { amount: '0.00', variationPercent: null },
        featuredAlbum: null,
      }),
    );
    renderPage();

    expect(await screen.findByRole('link', { name: 'Adicionar Primeiro Álbum' })).toHaveAttribute(
      'href',
      paths.search,
    );
    expect(screen.getByRole('region', { name: 'Possuo' })).toHaveTextContent('0');
    expect(screen.queryByRole('region', { name: 'Cartas da coleção' })).not.toBeInTheDocument();
  });

  it('CA7: carregando e depois o erro com a mensagem da API', async () => {
    getSummary.mockRejectedValue(
      new ApiError({ status: 500, code: 'X', message: 'API fora do ar' }),
    );
    renderPage();

    expect(screen.getByText('Carregando…')).toBeInTheDocument();
    expect(await screen.findByText('API fora do ar')).toBeInTheDocument();
  });
});
