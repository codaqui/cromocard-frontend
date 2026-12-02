import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';
import type { PublicListing } from '@/types/public-listing';

import type { PublicProfile } from '../../public-profile.types';
import { PublicProfilePage } from './PublicProfilePage';

const api = vi.hoisted(() => ({ get: vi.fn(), getPage: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

const SELLER_ID = 'seller-tiago';

const tiago: PublicProfile = {
  id: SELLER_ID,
  username: 'tiago_trocas',
  location: { city: 'São Paulo', state: 'SP' },
  memberSince: '2026-03-04T12:00:00.000Z',
  isSeller: true,
  payoutVerified: true,
  completedSales: 312,
  activeListings: 1,
};

const messi: PublicListing = {
  id: 'listing-1',
  price: '1750.00',
  imageUrl: null,
  card: { id: 'card-1', name: 'Lionel Messi' },
  category: { id: 'c1', name: 'Futebol' },
  album: { id: 'a1', title: 'Copa 2026' },
  condition: { id: 'k1', name: 'Bom' },
  seller: { id: SELLER_ID, username: 'tiago_trocas' },
};

function withProfile(profile: PublicProfile, listings: PublicListing[] = [messi]) {
  api.get.mockResolvedValue(profile);
  api.getPage.mockResolvedValue({
    data: listings,
    meta: { page: 1, pageSize: 12, total: listings.length, totalPages: 1 },
  });
}

function renderPage(user: AuthenticatedUser | null = null) {
  return renderWithProviders({
    initialPath: `/usuarios/${SELLER_ID}`,
    routes: [{ path: '/usuarios/:id', element: <PublicProfilePage /> }],
    user,
  });
}

describe('PublicProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA4: mostra o nome de usuário, "cidade - UF • desde" e os totais', async () => {
    withProfile(tiago);
    renderPage();

    expect(await screen.findByRole('heading', { name: 'tiago_trocas', level: 1 })).toBeVisible();
    expect(screen.getByText('São Paulo - SP • desde mar. de 2026')).toBeVisible();
    expect(screen.getByText('Vendas concluídas').nextSibling).toHaveTextContent('312');
    expect(screen.getByText('Anúncios ativos').nextSibling).toHaveTextContent('1');
    expect(api.get).toHaveBeenCalledWith(`/profiles/${SELLER_ID}`);
  });

  it('L5: vendedor com a conta pronta mostra os dois selos', async () => {
    withProfile(tiago);
    renderPage();

    const badges = await screen.findByRole('list', { name: 'Selos' });
    expect(within(badges).getByText('Vendedor')).toBeVisible();
    expect(within(badges).getByText('Conta de recebimento verificada')).toBeVisible();
  });

  it('L5: conta de recebimento não verificada mostra só o selo de vendedor', async () => {
    withProfile({ ...tiago, payoutVerified: false });
    renderPage();

    const badges = await screen.findByRole('list', { name: 'Selos' });
    expect(within(badges).getByText('Vendedor')).toBeVisible();
    expect(within(badges).queryByText('Conta de recebimento verificada')).not.toBeInTheDocument();
  });

  it('CA5: lista os anúncios ativos com o total, sem repetir o @', async () => {
    withProfile(tiago);
    renderPage();

    const section = await screen.findByRole('region', {
      name: 'Anúncios ativos de tiago_trocas (1)',
    });
    expect(within(section).getByRole('link', { name: /Lionel Messi/ })).toHaveAttribute(
      'href',
      '/anuncios/listing-1',
    );
    expect(within(section).queryByText('@tiago_trocas')).not.toBeInTheDocument();
    expect(api.getPage).toHaveBeenCalledWith('/listings', {
      sellerId: SELLER_ID,
      page: 1,
      pageSize: 12,
    });
  });

  it('L10: cliente sem anúncios aparece sem selos e sem a lista', async () => {
    withProfile(
      { ...tiago, isSeller: false, payoutVerified: false, completedSales: 0, activeListings: 0 },
      [],
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'tiago_trocas' })).toBeVisible();
    expect(screen.queryByRole('list', { name: 'Selos' })).not.toBeInTheDocument();
    expect(await screen.findByText(/O perfil público mostra só/)).toBeVisible();
    expect(screen.queryByRole('heading', { name: /Anúncios ativos de/ })).not.toBeInTheDocument();
  });

  it('R5: sem nome de usuário nem endereço, mostra "—" e só o "desde"', async () => {
    withProfile({ ...tiago, username: null, location: null });
    renderPage();

    expect(await screen.findByRole('heading', { name: '—', level: 1 })).toBeVisible();
    expect(screen.getByText('desde mar. de 2026')).toBeVisible();
  });

  it('CA6: mostra o aviso de privacidade', async () => {
    withProfile(tiago);
    renderPage();

    expect(
      await screen.findByText(
        'O perfil público mostra só o nome de usuário, a cidade, as vendas e os anúncios ativos. Nome completo, e-mail, CPF e endereço nunca aparecem.',
      ),
    ).toBeVisible();
  });

  it('CCD050 L1: o visitante que seleciona "Denunciar perfil" vê o "Entre para continuar"', async () => {
    withProfile(tiago);
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /Denunciar perfil/ }));

    expect(await screen.findByRole('dialog', { name: 'Entre para continuar' })).toBeVisible();
  });

  it('CCD050 L2: o dono não vê "Denunciar perfil" no próprio perfil', async () => {
    withProfile(tiago);
    renderPage({ id: SELLER_ID, role: 'SELLER' });

    expect(await screen.findByRole('heading', { name: 'tiago_trocas' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Denunciar perfil/ })).not.toBeInTheDocument();
  });

  it('CCD050 CA1: o aviso "Denúncia enviada" some sozinho', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      withProfile(tiago);
      api.post.mockResolvedValue({ id: 'r1', status: 'PENDING' });
      renderPage({ id: 'gabriel', role: 'CUSTOMER' });
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

      await user.click(await screen.findByRole('button', { name: /Denunciar perfil/ }));
      const dialog = await screen.findByRole('dialog', { name: 'Denunciar @tiago_trocas' });
      await user.click(within(dialog).getByRole('radio', { name: 'Outro motivo' }));
      await user.click(within(dialog).getByRole('button', { name: 'Enviar denúncia' }));
      expect(await screen.findByText('Denúncia enviada')).toBeVisible();

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      await waitFor(() => expect(screen.queryByText('Denúncia enviada')).not.toBeInTheDocument());
    } finally {
      vi.useRealTimers();
    }
  });

  it('CCD050 CA1: o cliente logado denuncia e vê a confirmação', async () => {
    withProfile(tiago);
    api.post.mockResolvedValue({ id: 'r1', status: 'PENDING' });
    renderPage({ id: 'gabriel', role: 'CUSTOMER' });

    await userEvent.click(await screen.findByRole('button', { name: /Denunciar perfil/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Denunciar @tiago_trocas' });
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Tentativa de golpe' }));
    await userEvent.type(within(dialog).getByLabelText('DETALHES (OPCIONAL)'), 'Pediu Pix');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enviar denúncia' }));

    expect(await screen.findByText('Denúncia enviada')).toBeVisible();
    expect(screen.queryByRole('dialog', { name: /Denunciar @/ })).not.toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith(`/profiles/${SELLER_ID}/reports`, {
      reason: 'Tentativa de golpe',
      description: 'Pediu Pix',
    });
  });

  it('CA7: enquanto carrega, mostra o carregando', () => {
    api.get.mockReturnValue(new Promise(() => undefined));
    renderPage();

    expect(screen.getByText('Carregando perfil…')).toBeVisible();
  });

  it('CA7: falha da API mostra o erro de carregamento', async () => {
    api.get.mockRejectedValue(new Error('rede'));
    renderPage();

    expect(await screen.findByText('Não foi possível carregar o perfil.')).toBeVisible();
  });

  it('L10: usuário indisponível mostra "Perfil não encontrado"', async () => {
    api.get.mockRejectedValue(
      new ApiError({ status: 404, code: 'PROFILE_NOT_FOUND', message: 'x' }),
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Perfil não encontrado' })).toBeVisible();
  });
});
