import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import { SiteShell } from './SiteShell';

const getStripeAccount = vi.hoisted(() => vi.fn());
const createOnboardingLink = vi.hoisted(() => vi.fn());
const getEligibility = vi.hoisted(() =>
  vi.fn().mockResolvedValue({ canCreate: true, stripeAccountReady: true, hasPrimaryAddress: true }),
);

vi.mock('@/features/marketplace/seller-account/seller-account.api', () => ({
  sellerAccountApi: { get: getStripeAccount, createOnboardingLink, refresh: vi.fn() },
}));

vi.mock('@/features/marketplace/listings/listings.api', () => ({
  listingsApi: {
    getEligibility,
    listConditions: vi.fn().mockResolvedValue([]),
    create: vi.fn(),
    searchCards: vi.fn(),
    uploadPhoto: vi.fn(),
  },
}));

const listNotifications = vi.hoisted(() => vi.fn());

vi.mock('@/features/notifications/notifications.api', () => ({
  notificationsApi: { list: listNotifications, markAsRead: vi.fn() },
}));
vi.mock('@/lib/socket', () => ({ connectSocket: () => ({ on: vi.fn(), off: vi.fn() }) }));

const routes = [
  {
    element: <SiteShell />,
    children: [
      { path: paths.home, element: <h1>Início</h1> },
      { path: paths.dashboard, element: <h1>Minha coleção</h1> },
      { path: paths.search, element: <h1>Pesquisar</h1> },
      { path: paths.marketplace, element: <h1>Explorar marketplace</h1> },
      { path: paths.profile, element: <h1>Meu perfil</h1> },
      { path: paths.seller.listings, element: <h1>Meus Anúncios</h1> },
      { path: paths.backoffice.root, element: <h1>Painel administrativo</h1> },
    ],
  },
];

function renderShell(user: AuthenticatedUser | null = null, signOut = vi.fn()) {
  return renderWithProviders({ routes, initialPath: paths.home, user, signOut });
}

describe('SiteShell', () => {
  beforeEach(() => {
    listNotifications.mockResolvedValue({
      data: [],
      meta: {
        nextCursor: null,
        counts: { ALL: 3, UNREAD: 3, MESSAGES: 0, GROUPS: 0, PLATFORM: 3, ORDERS: 0 },
      },
    });
    getStripeAccount.mockResolvedValue({
      status: 'NOT_CONNECTED',
      pendingReason: null,
    });
  });

  it('CCD001 CA11: o visitante vê Início, Marketplace e Pesquisar, a divisória e as páginas de ajuda', () => {
    renderShell();

    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(
      within(menu)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Início', 'Marketplace', 'Pesquisar', 'Como funciona', 'Central de ajuda']);
    expect(within(menu).getByRole('link', { name: 'Início' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('CCD078 CA9: o cliente logado vê "Marketplace" destacado no Explorar', () => {
    renderWithProviders({
      routes,
      initialPath: paths.marketplace,
      user: { id: '1', role: 'CUSTOMER' },
    });

    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(within(menu).getByRole('link', { name: 'Marketplace' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('CCD002 CA8: o cliente logado vê "Pesquisar" destacado na busca', () => {
    renderWithProviders({
      routes,
      initialPath: `${paths.search}?q=charizard`,
      user: { id: '1', role: 'CUSTOMER' },
    });

    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(within(menu).getByRole('link', { name: 'Pesquisar' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(menu).getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current');
  });

  it('CCD001 CA11: o visitante vê o rodapé com os três links', () => {
    renderShell();

    const footer = screen.getByRole('navigation', { name: 'Rodapé' });
    expect(screen.getByText('© 2026 CromoCard')).toBeInTheDocument();
    expect(
      within(footer)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Como funciona', paths.howItWorks],
      ['Central de ajuda', paths.help],
      ['Termos de Uso e Privacidade', paths.terms],
    ]);
  });

  it('CCD001 CA11: o cliente logado vê o menu da Área do Cliente, sem o rodapé', () => {
    renderWithProviders({
      routes,
      initialPath: paths.dashboard,
      user: { id: '1', role: 'CUSTOMER' },
    });

    expect(screen.getByRole('link', { name: 'CromoCard' })).toHaveAttribute('href', paths.home);
    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    expect(
      within(menu)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      'Início',
      'Marketplace',
      'Pesquisar',
      'Categorias',
      'Álbuns',
      'Comunidades',
      'Mensagens',
      'Meus pedidos',
      'Sugestões',
      'Perfil',
      'Configurações',
      'Como funciona',
      'Central de ajuda',
    ]);
    const home = within(menu).getByRole('link', { name: 'Início' });
    expect(home).toHaveAttribute('href', paths.dashboard);
    expect(home).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('navigation', { name: 'Rodapé' })).not.toBeInTheDocument();
  });

  it.each([
    ['Central de ajuda', paths.help],
    ['Como funciona', paths.howItWorks],
  ])(
    'CCD005 CA1 e CA5: o visitante abre %s pelo menu, com o item destacado',
    async (label, path) => {
      renderWithProviders({
        routes: [
          {
            element: <SiteShell />,
            children: [
              { path: paths.home, element: <h1>Início</h1> },
              { path, element: <h1>{label}</h1> },
            ],
          },
        ],
        initialPath: paths.home,
        user: null,
      });
      const menu = screen.getByRole('navigation', { name: 'Menu principal' });

      await userEvent.click(within(menu).getByRole('link', { name: label }));

      expect(await screen.findByRole('heading', { name: label })).toBeInTheDocument();
      expect(within(menu).getByRole('link', { name: label })).toHaveAttribute(
        'aria-current',
        'page',
      );
    },
  );

  it.each([
    ['CUSTOMER', true],
    ['SELLER', true],
    ['ADMIN', false],
  ] as const)(
    'CCD103 R1, CCD046 R2, CCD077 R2 e CCD039 CA7: Sugestões, Mensagens, Meus pedidos e Comunidades para %s aparecem = %s (o admin não usa)',
    (role, shown) => {
      renderShell({ id: '1', role });

      const menu = screen.getByRole('navigation', { name: 'Menu principal' });
      expect(within(menu).queryByRole('link', { name: 'Sugestões' }) !== null).toBe(shown);
      expect(within(menu).queryByRole('link', { name: 'Mensagens' }) !== null).toBe(shown);
      expect(within(menu).queryByRole('link', { name: 'Meus pedidos' }) !== null).toBe(shown);
      expect(within(menu).queryByRole('link', { name: 'Comunidades' }) !== null).toBe(shown);
    },
  );

  it.each([
    ['SELLER', true],
    ['CUSTOMER', false],
    ['ADMIN', false],
  ] as const)(
    'CCD108 R2, CCD109 CA23: o grupo Vendedor com a Visão geral e Pedidos e envios para %s aparece = %s',
    (role, shown) => {
      renderShell({ id: '1', role });

      const menu = screen.getByRole('navigation', { name: 'Menu principal' });
      expect(within(menu).queryByRole('group', { name: 'Vendedor' }) !== null).toBe(shown);
      expect(within(menu).queryByRole('link', { name: 'Visão geral' })?.getAttribute('href')).toBe(
        shown ? paths.seller.overview : undefined,
      );
      expect(
        within(menu).queryByRole('link', { name: 'Pedidos e envios' })?.getAttribute('href'),
      ).toBe(shown ? paths.seller.sales : undefined);
    },
  );

  it('CCD076 CA11: o vendedor tem Meus anúncios no menu, destacado na própria página', async () => {
    renderShell({ id: '1', role: 'SELLER' });

    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    const link = within(menu).getByRole('link', { name: 'Meus anúncios' });
    expect(link).toHaveAttribute('href', paths.seller.listings);
    expect(link).not.toHaveAttribute('aria-current');

    await userEvent.click(link);

    expect(await screen.findByRole('heading', { name: 'Meus Anúncios' })).toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Meus anúncios' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it.each([
    ['NOT_CONNECTED', false],
    ['VERIFYING', false],
    ['READY', true],
  ] as const)(
    'CCD108 R2: o Criar Anúncio do topo do vendedor com a conta %s fica habilitado = %s',
    async (status, enabled) => {
      getStripeAccount.mockResolvedValue({ status, pendingReason: null });
      renderShell({ id: '1', role: 'SELLER' });

      const button = screen.getByRole('button', { name: 'Criar Anúncio' });
      await vi.waitFor(() => expect(getStripeAccount).toHaveBeenCalled());
      await vi.waitFor(() => expect(button.hasAttribute('disabled')).toBe(!enabled));
      if (!enabled) {
        expect(button).toHaveAccessibleDescription(
          'Conecte sua conta de recebimento para publicar anúncios',
        );
      }
    },
  );

  it('CCD084 T12: o Criar Anúncio do topo abre o formulário de anúncio', async () => {
    getStripeAccount.mockResolvedValue({ status: 'READY', pendingReason: null });
    renderShell({ id: '1', role: 'SELLER' });

    const button = screen.getByRole('button', { name: 'Criar Anúncio' });
    await vi.waitFor(() => expect(button).toBeEnabled());
    await userEvent.click(button);

    expect(await screen.findByRole('dialog', { name: 'Criar anúncio' })).toBeInTheDocument();
  });

  it('CCD084 CA7: pelo topo, o aviso de conta bloqueada leva ao cadastro na Stripe', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    getEligibility.mockResolvedValueOnce({
      canCreate: false,
      stripeAccountReady: false,
      hasPrimaryAddress: true,
    });
    createOnboardingLink.mockResolvedValue({ url: 'https://connect.stripe.com/setup/e/acct_1' });
    getStripeAccount.mockResolvedValue({ status: 'READY', pendingReason: null });
    renderShell({ id: '1', role: 'SELLER' });

    const button = screen.getByRole('button', { name: 'Criar Anúncio' });
    await vi.waitFor(() => expect(button).toBeEnabled());
    await userEvent.click(button);
    await userEvent.click(await screen.findByRole('button', { name: 'Conectar conta Stripe' }));

    await vi.waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://connect.stripe.com/setup/e/acct_1'),
    );
    vi.unstubAllGlobals();
  });

  it.each(['CUSTOMER', 'ADMIN'] as const)('o Criar Anúncio do topo não aparece para %s', (role) => {
    renderShell({ id: '1', role });

    expect(screen.queryByRole('button', { name: 'Criar Anúncio' })).not.toBeInTheDocument();
    expect(getStripeAccount).not.toHaveBeenCalled();
  });

  it('CCD001 R15: para o visitante, oferece Entrar e Criar conta grátis', () => {
    renderShell();

    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', paths.login);
    expect(screen.getByRole('link', { name: 'Criar conta grátis' })).toHaveAttribute(
      'href',
      paths.register,
    );
  });

  it('CCD002 CA1: a busca leva para Pesquisar com o termo, na aba Tudo', async () => {
    const router = renderShell();

    await userEvent.type(screen.getByRole('searchbox'), 'pokemon{Enter}');

    expect(await screen.findByRole('heading', { name: 'Pesquisar' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?q=pokemon&tipo=tudo');
  });

  it('para quem entrou, o menu da conta tem o Sair', async () => {
    const signOut = vi.fn();
    renderShell({ id: '1', role: 'CUSTOMER' }, signOut);

    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cliente' }));
    expect(screen.queryByRole('menuitem', { name: 'BackOffice' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));

    expect(signOut).toHaveBeenCalledOnce();
  });

  it('para o administrador, o menu da conta leva ao BackOffice', async () => {
    renderShell({ id: '1', role: 'ADMIN' });

    await userEvent.click(screen.getByRole('button', { name: 'Administrador' }));

    expect(screen.getByRole('menuitem', { name: 'BackOffice' })).toBeInTheDocument();
  });

  it('o menu da conta leva ao perfil', async () => {
    renderShell({ id: '1', role: 'CUSTOMER' });

    await userEvent.click(screen.getByRole('button', { name: 'Cliente' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Meu perfil' }));

    expect(await screen.findByRole('heading', { name: 'Meu perfil' })).toBeInTheDocument();
  });

  it('o administrador chega ao BackOffice pelo menu da conta', async () => {
    renderShell({ id: '1', role: 'ADMIN' });

    await userEvent.click(screen.getByRole('button', { name: 'Administrador' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'BackOffice' }));

    expect(
      await screen.findByRole('heading', { name: 'Painel administrativo' }),
    ).toBeInTheDocument();
  });

  it('CA19: cliente e vendedor veem o sino com o número de não lidas', async () => {
    renderShell({ id: 'u-1', role: 'CUSTOMER' });

    expect(
      await screen.findByRole('button', { name: 'Notificações, 3 não lidas' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Notificações' })).toBeInTheDocument();
  });

  it('o administrador não tem central de notificações no site', async () => {
    renderShell({ id: 'u-2', role: 'ADMIN' });

    await screen.findByRole('heading', { name: 'Início' });
    expect(screen.queryByRole('button', { name: /^Notificações/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Notificações' })).not.toBeInTheDocument();
    expect(listNotifications).not.toHaveBeenCalled();
  });
});
