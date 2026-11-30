import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { counts, listItem, ordersPage } from '../../test/orderFixtures';
import { MyOrdersPage } from './MyOrdersPage';

const api = vi.hoisted(() => ({ get: vi.fn(), getWithMeta: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

const asResponse = ({ items, meta }: ReturnType<typeof ordersPage>) => ({ data: items, meta });

const fiveOrders = [
  listItem('o1', { code: 88213, status: 'DELIVERED' }),
  listItem('o2', {
    code: 88190,
    status: 'SHIPPED',
    card: { name: 'Charizard VMAX Shiny', frontImageUrl: null },
  }),
  listItem('o3', { code: 88102, status: 'PAID', seller: { username: null, name: 'Kanto Store' } }),
  listItem('o4', { code: 87955, status: 'COMPLETED' }),
  listItem('o5', { code: 87920, status: 'CANCELED' }),
];

const fiveCounts = counts({ ALL: 5, PAID: 1, SHIPPED: 1, DELIVERED: 1, COMPLETED: 1, CANCELED: 1 });

function renderPage() {
  return renderWithProviders({
    user: { id: 'ana', role: 'CUSTOMER' },
    initialPath: '/pedidos',
    routes: [
      { path: '/pedidos', element: <MyOrdersPage /> },
      { path: '/pedidos/:id', element: <p>Detalhe aberto</p> },
    ],
  });
}

const rows = () =>
  within(screen.getByRole('table', { name: 'Pedidos' }))
    .getAllByRole('row')
    .slice(1);

describe('MyOrdersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA1: mostra o cabeçalho e os pedidos com número, carta, vendedor, data, total e status', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(ordersPage(fiveOrders, { counts: fiveCounts })));
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Meus pedidos', level: 1 })).toBeVisible();
    expect(await screen.findByRole('table', { name: 'Pedidos' })).toBeVisible();
    expect(screen.getByText('COMPRAS')).toBeVisible();
    expect(
      screen.getByText('Acompanhe o pagamento, o envio e a entrega das suas compras.'),
    ).toBeVisible();
    expect(rows()).toHaveLength(5);
    const first = within(rows()[0] as HTMLElement);
    expect(first.getByText('#PED-88213')).toBeVisible();
    expect(first.getByText('Lionel Messi')).toBeVisible();
    expect(first.getByText('@tiago_trocas')).toBeVisible();
    expect(first.getByText('18/11/2026')).toBeVisible();
    expect(first.getByText('R$ 1.788,40')).toBeVisible();
    expect(first.getByText('Entregue')).toBeVisible();
    expect(within(rows()[2] as HTMLElement).getByText('Kanto Store')).toBeVisible();
  });

  it('CA1: a aba "Todos" abre primeiro e pede a lista sem filtro', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(ordersPage(fiveOrders, { counts: fiveCounts })));
    renderPage();

    expect(await screen.findByRole('button', { name: 'Todos (5)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(api.getWithMeta).toHaveBeenCalledWith('/orders', {
      status: undefined,
      page: 1,
      pageSize: 20,
    });
  });

  it('CA2: cada aba mostra a quantidade, e "Enviado" pede só os enviados', async () => {
    api.getWithMeta
      .mockResolvedValueOnce(asResponse(ordersPage(fiveOrders, { counts: fiveCounts })))
      .mockResolvedValue(
        asResponse(ordersPage([fiveOrders[1]!], { counts: fiveCounts, total: 1 })),
      );
    renderPage();

    const group = await screen.findByRole('group', { name: 'Filtrar pedidos por status' });
    expect(
      within(group)
        .getAllByRole('button')
        .map((tab) => tab.textContent),
    ).toEqual([
      'Todos (5)',
      'Aguardando pagamento (0)',
      'Pago (1)',
      'Enviado (1)',
      'Entregue (1)',
      'Concluído (1)',
      'Cancelado (1)',
    ]);
    await userEvent.click(within(group).getByRole('button', { name: 'Enviado (1)' }));

    expect(api.getWithMeta).toHaveBeenLastCalledWith('/orders', {
      status: 'SHIPPED',
      page: 1,
      pageSize: 20,
    });
    expect(await screen.findByText('#PED-88190')).toBeVisible();
    expect(screen.queryByText('#PED-88213')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviado (1)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('CA2: uma aba sem pedidos diz que não há pedidos com esse status', async () => {
    api.getWithMeta
      .mockResolvedValueOnce(asResponse(ordersPage(fiveOrders, { counts: fiveCounts })))
      .mockResolvedValue(asResponse(ordersPage([], { counts: fiveCounts })));
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Aguardando pagamento (0)' }));

    expect(await screen.findByText('Nenhum pedido com este status.')).toBeVisible();
  });

  it('CA12: com mais de 20 pedidos mostra a paginação e pede a página escolhida', async () => {
    const twenty = Array.from({ length: 20 }, (_, index) =>
      listItem(`o${index}`, { code: index + 1 }),
    );
    const meta = { counts: counts({ ALL: 25, PAID: 25 }), total: 25, totalPages: 2 };
    api.getWithMeta.mockResolvedValue(asResponse(ordersPage(twenty, meta)));
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: '2' }));

    expect(api.getWithMeta).toHaveBeenLastCalledWith('/orders', {
      status: undefined,
      page: 2,
      pageSize: 20,
    });
  });

  it('CA5 da lista: "Ver pedido" abre o detalhe do pedido', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(ordersPage(fiveOrders, { counts: fiveCounts })));
    renderPage();

    const [first] = await screen.findAllByRole('link', { name: 'Ver pedido' });
    await userEvent.click(first as HTMLElement);

    expect(await screen.findByText('Detalhe aberto')).toBeVisible();
  });

  it('CA6: sem pedidos mostra "Você ainda não possui pedidos." e não mostra abas nem tabela', async () => {
    api.getWithMeta.mockResolvedValue(asResponse(ordersPage([])));
    renderPage();

    expect(await screen.findByText('Você ainda não possui pedidos.')).toBeVisible();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('CA9: enquanto carrega mostra o carregamento, e não a lista vazia', () => {
    api.getWithMeta.mockReturnValue(new Promise(() => undefined));
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando pedidos…');
    expect(screen.queryByText('Você ainda não possui pedidos.')).not.toBeInTheDocument();
  });

  it('CA9: se a busca falha mostra o erro, e não a lista vazia', async () => {
    api.getWithMeta.mockRejectedValue(new Error('falhou'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar seus pedidos.',
    );
    expect(screen.queryByText('Você ainda não possui pedidos.')).not.toBeInTheDocument();
  });
});
