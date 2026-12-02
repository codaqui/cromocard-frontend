import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { SalesPage as SalesPageData } from '../../sales.types';
import { NOW, saleDetailWith, saleWith, salesPageWith } from '../../test/salesFixtures';
import { SalesPage } from './SalesPage';

const api = vi.hoisted(() => ({ get: vi.fn(), getWithMeta: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

const asResponse = ({ items, meta }: SalesPageData) => ({ data: items, meta });

const fourSales = [
  saleWith({ id: 's1' }),
  saleWith({
    id: 's2',
    code: 88233,
    createdAt: '2026-11-18T21:12:00Z',
    shipBy: '2026-11-20T11:48:00Z',
    itemsAmount: '720.00',
    card: {
      name: 'Lionel Messi Prizm',
      number: null,
      frontImageUrl: null,
      conditionName: 'Near Mint',
    },
    buyer: { displayName: 'Pedro Henrique S.', city: 'Curitiba', state: 'PR' },
  }),
  saleWith({
    id: 's3',
    code: 88250,
    status: 'SHIPPED',
    createdAt: '2026-11-08T15:00:00Z',
    trackingCode: 'BR482913557BR',
    trackingUrl: 'https://www.melhorrastreio.com.br/rastreio/BR482913557BR',
  }),
  saleWith({ id: 's4', code: 87990, status: 'COMPLETED', createdAt: '2026-10-28T15:00:00Z' }),
];

const emptyPage = () =>
  salesPageWith([], {
    counts: { PAID: 0, SHIPPED: 0, DELIVERED: 0, CANCELED: 0 },
    summary: {
      awaitingShipment: 0,
      inTransit: 0,
      inTransitCarriers: [],
      deliveredThisMonth: 0,
      deliveredThisWeek: 0,
      retainedAmount: '0.00',
    },
  });

function renderPage() {
  return renderWithProviders({
    user: { id: 'elisa', role: 'SELLER' },
    initialPath: '/vendedor/pedidos',
    routes: [{ path: '/vendedor/pedidos', element: <SalesPage /> }],
  });
}

const rows = () =>
  within(screen.getByRole('table', { name: 'Vendas' }))
    .getAllByRole('row')
    .slice(1);

describe('SalesPage (CCD109)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true });
    vi.clearAllMocks();
    api.get.mockResolvedValue({ status: 'READY', pendingReason: null });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('CA1: mostra o cabeçalho, as abas com as contagens e as vendas com o prazo em horas', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith(fourSales)));
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Pedidos & Envios', level: 1 }),
    ).toBeVisible();
    expect(screen.getByText('3 aguardando envio')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Aguardando envio (3)', pressed: true }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Entregues (38)' })).toBeVisible();
    const first = within(rows()[0] as HTMLElement);
    expect(first.getByText('#PED-88241')).toBeVisible();
    expect(first.getByText('Hoje, 10:48')).toBeVisible();
    expect(first.getByText('Charizard VMAX Shiny #SV107')).toBeVisible();
    expect(first.getByText('Mint • 1 un.')).toBeVisible();
    expect(first.getByText('Ana Beatriz L.')).toBeVisible();
    expect(first.getByText('São Paulo - SP')).toBeVisible();
    expect(first.getByText('R$ 1.750,00')).toBeVisible();
    expect(first.getByText('Envie em até 46h')).toBeVisible();
    expect(within(rows()[1] as HTMLElement).getByText('Ontem, 18:12')).toBeVisible();
    expect(api.getWithMeta).toHaveBeenCalledWith('/sales', {
      tab: 'PAID',
      period: 30,
      page: 1,
      pageSize: 20,
    });
  });

  it('CA14: mostra os quatro cartões', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith(fourSales)));
    renderPage();

    const awaiting = await screen.findByRole('region', { name: 'Aguardando envio' });
    expect(within(awaiting).getByText('3')).toBeVisible();
    expect(within(awaiting).getByText('Prazo de até 48h')).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'Em trânsito' })).getByText('Correios e Jadlog'),
    ).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'Entregues no mês' })).getByText('+9 esta semana'),
    ).toBeVisible();
    const retained = screen.getByRole('region', { name: 'Valor retido' });
    expect(within(retained).getByText('R$ 4.280,00')).toBeVisible();
    expect(within(retained).getByText('Liberado após a entrega')).toBeVisible();
  });

  it('CA16: "Acompanhar" abre o rastreio numa nova aba, e o concluído aparece como entregue com o pagamento liberado', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith(fourSales)));
    renderPage();

    await screen.findByRole('table', { name: 'Vendas' });
    const shipped = within(rows()[2] as HTMLElement);
    const track = shipped.getByRole('link', { name: 'Acompanhar' });
    expect(track).toHaveAttribute(
      'href',
      'https://www.melhorrastreio.com.br/rastreio/BR482913557BR',
    );
    expect(track).toHaveAttribute('target', '_blank');
    expect(shipped.getByText('BR482913557BR')).toBeVisible();
    const completed = within(rows()[3] as HTMLElement);
    expect(completed.getByText('Entregue')).toBeVisible();
    expect(completed.getByText('Pagamento liberado')).toBeVisible();
    expect(completed.getByRole('button', { name: 'Ver detalhes' })).toBeVisible();
  });

  it('CA2, CA16: "Gerar etiqueta" abre o modal do pedido e "Ver detalhes" abre o modal só de leitura', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith(fourSales)));
    api.get.mockImplementation((url: string) =>
      Promise.resolve(
        url.startsWith('/sales/') ? saleDetailWith() : { status: 'READY', pendingReason: null },
      ),
    );
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderPage();

    await user.click(
      within((await screen.findAllByRole('row'))[1] as HTMLElement).getByRole('button', {
        name: 'Gerar etiqueta',
      }),
    );
    expect(await screen.findByRole('dialog', { name: 'Gerar etiqueta' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(
      within(rows()[3] as HTMLElement).getByRole('button', { name: 'Ver detalhes' }),
    );
    expect(await screen.findByRole('dialog', { name: 'Detalhes do pedido' })).toBeVisible();
  });

  it('a venda cancelada fica sem ação, e a enviada sem link de rastreio abre os detalhes', async () => {
    const sales = [
      saleWith({ id: 'c1', code: 87001, status: 'CANCELED' }),
      saleWith({
        id: 'e1',
        code: 87002,
        status: 'SHIPPED',
        trackingCode: 'AA1',
        trackingUrl: null,
      }),
    ];
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith(sales)));
    renderPage();

    await screen.findByRole('table', { name: 'Vendas' });
    expect(within(rows()[0] as HTMLElement).queryByRole('button')).toBeNull();
    expect(within(rows()[0] as HTMLElement).queryByRole('link')).toBeNull();
    expect(
      within(rows()[1] as HTMLElement).getByRole('button', { name: 'Ver detalhes' }),
    ).toBeVisible();
  });

  it('CA15: trocar de aba e de período pede a lista de novo, da primeira página', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith(fourSales)));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderPage();

    await user.click(await screen.findByRole('button', { name: 'Entregues (38)' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Período' }), 'Últimos 90 dias');

    expect(api.getWithMeta).toHaveBeenLastCalledWith('/sales', {
      tab: 'DELIVERED',
      period: 90,
      page: 1,
      pageSize: 20,
    });
  });

  it('mostra a paginação com mais de 20 vendas e pede a página escolhida', async () => {
    api.getWithMeta.mockResolvedValue(
      asResponse(salesPageWith(fourSales, { total: 25, totalPages: 2 })),
    );
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderPage();

    await user.click(await screen.findByRole('button', { name: /Próxima|2/ }));

    expect(api.getWithMeta).toHaveBeenLastCalledWith(
      '/sales',
      expect.objectContaining({ page: 2 }),
    );
  });

  it('o pedido pago fora do prazo mostra o prazo vencido', async () => {
    api.getWithMeta.mockResolvedValue(
      asResponse(salesPageWith([saleWith({ shipBy: '2026-11-19T10:00:00Z' })])),
    );
    renderPage();

    expect(await screen.findByText('Prazo de envio vencido')).toBeVisible();
  });

  it('CA9: a aba sem pedidos no período mostra o texto da aba', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(salesPageWith([])));
    renderPage();

    expect(await screen.findByText('Nenhum pedido nesta aba nos últimos 30 dias.')).toBeVisible();
  });

  it('CA9: o vendedor sem vendas vê o estado vazio com "Criar anúncio"', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(emptyPage()));
    renderPage();

    expect(
      await screen.findByText(
        'Você ainda não tem vendas. Quando alguém comprar uma carta sua, o pedido aparece aqui.',
      ),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Criar anúncio' })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Valor retido' })).toBeNull();
  });

  it('CA9: sem conta de recebimento pronta, o "Criar anúncio" do estado vazio fica desabilitado com o motivo', async () => {
    api.get.mockResolvedValue({ status: 'NOT_CONNECTED', pendingReason: null });
    api.getWithMeta.mockResolvedValue(asResponse(emptyPage()));
    renderPage();

    const create = await screen.findByRole('button', { name: 'Criar anúncio' });
    expect(create).toBeDisabled();
    expect(create).toHaveAccessibleDescription(
      'Conecte sua conta de recebimento para publicar anúncios',
    );
  });

  it('CA9: se a conta deixou de estar pronta, o "Criar anúncio" leva para conectar a conta Stripe', async () => {
    api.get.mockImplementation((url: string) =>
      Promise.resolve(
        url === '/me/listings/eligibility'
          ? { stripeAccountReady: false, hasPrimaryAddress: true }
          : { status: 'READY', pendingReason: null },
      ),
    );
    api.post.mockResolvedValue({ url: 'https://connect.stripe.com/setup/e/acct_1/abc' });
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    api.getWithMeta.mockResolvedValue(asResponse(emptyPage()));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderPage();

    const create = await screen.findByRole('button', { name: 'Criar anúncio' });
    await vi.waitFor(() => expect(create).toBeEnabled());
    await user.click(create);
    await user.click(await screen.findByRole('button', { name: 'Conectar conta Stripe' }));

    await vi.waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://connect.stripe.com/setup/e/acct_1/abc'),
    );
    vi.unstubAllGlobals();
  });

  it('CA9: mostra o carregamento e, com a falha, o erro com "Tentar de novo"', async () => {
    api.getWithMeta
      .mockRejectedValueOnce(new Error('falhou'))
      .mockResolvedValue(asResponse(salesPageWith(fourSales)));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderPage();

    expect(screen.getByText('Carregando suas vendas…')).toBeVisible();
    expect(await screen.findByText('Não foi possível carregar suas vendas.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('table', { name: 'Vendas' })).toBeVisible();
  });
});
