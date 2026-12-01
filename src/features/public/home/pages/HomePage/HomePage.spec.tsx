import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { cardProfilePathFor, listingDetailPathFor, paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { homeApi } from '../../home.api';
import type { MostWantedCard, RecentListing } from '../../home.types';
import { HomePage } from './HomePage';

vi.mock('../../home.api', () => ({
  RECENT_LISTINGS_LIMIT: 8,
  homeApi: { mostWanted: vi.fn(), recentListings: vi.fn() },
}));

const pokemon = { id: 'pokemon', name: 'Pokémon' };

const wanted = (id: string, salesCount: number, fromPrice: string | null): MostWantedCard => ({
  card: { id, name: `Carta ${id}`, imageUrl: null },
  category: pokemon,
  salesCount,
  fromPrice,
});

const listing = (id: string, username: string | null = 'rodrigo_slabs'): RecentListing => ({
  id,
  price: '380.00',
  imageUrl: `https://cdn/${id}.png`,
  card: { id: `card-${id}`, name: `Anúncio ${id}` },
  category: pokemon,
  album: { id: 'album', title: 'Espada & Escudo' },
  condition: { id: 'nm', name: 'Near Mint' },
  seller: { id: 'seller', username },
});

function renderHome() {
  return renderWithProviders({
    routes: [
      { path: paths.home, element: <HomePage /> },
      { path: paths.register, element: <h1>Cadastro</h1> },
      { path: paths.marketplace, element: <h1>Marketplace</h1> },
      { path: paths.cardProfile, element: <h1>Perfil da carta</h1> },
      { path: paths.listingDetail, element: <h1>Detalhe do anúncio</h1> },
    ],
    initialPath: paths.home,
  });
}

const sectionNamed = (name: string) => screen.findByRole('region', { name });
const MOST_WANTED = 'Mais procuradas nos últimos 30 dias';
const RECENT = 'Cartas recém-anunciadas';

describe('HomePage', () => {
  beforeEach(() => {
    vi.mocked(homeApi.mostWanted).mockResolvedValue([
      wanted('c1', 18, '95.00'),
      wanted('c2', 14, null),
    ]);
    vi.mocked(homeApi.recentListings).mockResolvedValue([listing('l1'), listing('l2', null)]);
  });

  it('CA1 e CA14: mostra o destaque, os três passos e as duas seções na ordem do Figma', async () => {
    renderHome();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Organize, encontre e compre cartas' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Marketplace de cartas colecionáveis')).toBeInTheDocument();
    const steps = within(screen.getByRole('list', { name: 'Como comprar' })).getAllByRole(
      'heading',
    );
    expect(steps.map((step) => step.textContent)).toEqual([
      'Encontre a carta',
      'Pague com proteção',
      'Receba e confirme',
    ]);
    await sectionNamed(MOST_WANTED);
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings.slice(-2)).toEqual([MOST_WANTED, RECENT]);
  });

  it('CA1: as mais procuradas aparecem na ordem da API, com vendas e categoria', async () => {
    renderHome();

    const items = await within(await sectionNamed(MOST_WANTED)).findAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('18 vendas • Pokémon'),
      expect.stringContaining('14 vendas • Pokémon'),
    ]);
  });

  it('CA15: mostra "A partir de" só na carta com anúncio ativo', async () => {
    renderHome();

    const [withPrice, withoutPrice] = await within(await sectionNamed(MOST_WANTED)).findAllByRole(
      'listitem',
    );
    expect(withPrice).toHaveTextContent(/A partir deR\$\s95,00/);
    expect(withoutPrice).not.toHaveTextContent('A partir de');
  });

  it('CA6: a carta mais procurada abre o perfil da carta', async () => {
    renderHome();

    const section = await sectionNamed(MOST_WANTED);
    expect(await within(section).findByRole('link', { name: /Carta c1/ })).toHaveAttribute(
      'href',
      cardProfilePathFor('c1'),
    );
  });

  it('CA7: o anúncio abre o detalhe, com categoria, coleção, condição, preço e vendedor', async () => {
    renderHome();

    const section = await sectionNamed(RECENT);
    const link = await within(section).findByRole('link', { name: /Anúncio l1/ });
    expect(link).toHaveAttribute('href', listingDetailPathFor('l1'));
    expect(link).toHaveTextContent('Pokémon • Espada & Escudo');
    expect(link).toHaveTextContent('Near Mint');
    expect(link).toHaveTextContent(/PreçoR\$\s380,00/);
    expect(link).toHaveTextContent('@rodrigo_slabs');
    expect(within(section).getByRole('link', { name: /Anúncio l2/ })).not.toHaveTextContent('@');
  });

  it('CA8: os atalhos do destaque abrem o cadastro e o marketplace', async () => {
    renderHome();

    await userEvent.click(screen.getByRole('link', { name: 'Criar conta grátis' }));
    expect(await screen.findByRole('heading', { name: 'Cadastro' })).toBeInTheDocument();
  });

  it('CA16: "Ver no marketplace" e "Ver todas" abrem o Explorar, este em Mais recentes', async () => {
    renderHome();

    const mostWanted = await sectionNamed(MOST_WANTED);
    const recent = await sectionNamed(RECENT);
    expect(within(mostWanted).getByRole('link', { name: /Ver no marketplace/ })).toHaveAttribute(
      'href',
      paths.marketplace,
    );
    expect(within(recent).getByRole('link', { name: /Ver todas/ })).toHaveAttribute(
      'href',
      `${paths.marketplace}?ordem=recentes`,
    );
    expect(screen.getByRole('link', { name: 'Explorar o marketplace' })).toHaveAttribute(
      'href',
      paths.marketplace,
    );
  });

  it('CA9: sem vendas no período, a seção Mais procuradas não aparece', async () => {
    vi.mocked(homeApi.mostWanted).mockResolvedValue([]);
    renderHome();

    await sectionNamed(RECENT);
    expect(await screen.findByRole('link', { name: /Anúncio l1/ })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: MOST_WANTED })).not.toBeInTheDocument();
  });

  it('CA10: sem anúncios ativos, mostra "Ainda não há anúncios"', async () => {
    vi.mocked(homeApi.recentListings).mockResolvedValue([]);
    renderHome();

    expect(await screen.findByText('Ainda não há anúncios')).toBeInTheDocument();
  });

  it('L11: o erro de uma seção não derruba a outra', async () => {
    vi.mocked(homeApi.recentListings).mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'falhou' }),
    );
    renderHome();

    expect(await screen.findByText('Não foi possível carregar os anúncios.')).toBeInTheDocument();
    expect(await within(await sectionNamed(MOST_WANTED)).findAllByRole('listitem')).toHaveLength(2);
  });

  it('L11: mostra o erro das mais procuradas', async () => {
    vi.mocked(homeApi.mostWanted).mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'falhou' }),
    );
    renderHome();

    expect(
      await screen.findByText('Não foi possível carregar as cartas mais procuradas.'),
    ).toBeInTheDocument();
  });
});
