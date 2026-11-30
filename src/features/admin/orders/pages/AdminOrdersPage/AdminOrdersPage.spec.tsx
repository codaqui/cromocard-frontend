import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { adminOrdersApi } from '../../admin-orders.api';
import {
  canceledOrder,
  completedOrder,
  deliveredOrder,
  emptyCounts,
  listRows,
  ordersPage,
  ordersSummary,
  problemRow,
} from '../../test/adminOrderFixtures';
import { AdminOrdersPage } from './AdminOrdersPage';

vi.mock('../../admin-orders.api', () => ({
  adminOrdersApi: {
    summary: vi.fn(),
    list: vi.fn(),
    detail: vi.fn(),
    cancel: vi.fn(),
    release: vi.fn(),
  },
}));

const api = vi.mocked(adminOrdersApi);

const defaultFilters = { tab: 'ALL', period: '30', q: '', page: 1 };

function renderPage() {
  return renderWithProviders({
    routes: [{ path: '/backoffice/orders', element: <AdminOrdersPage /> }],
    initialPath: '/backoffice/orders',
    user: { id: 'admin-1', role: 'ADMIN' },
  });
}

const rowOf = (code: string) => screen.getByRole('row', { name: new RegExp(code) });

const totalOf = (label: string) => screen.getByRole('region', { name: label });

describe('AdminOrdersPage (CCD111)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.summary.mockResolvedValue(ordersSummary);
    api.list.mockResolvedValue(ordersPage());
  });

  it('CA1: abre com os 4 totais, os últimos 30 dias e a lista do mais recente, de 8 em 8', async () => {
    renderPage();

    expect(screen.getByText('BACKOFFICE • MARKETPLACE')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'Pedidos e pagamentos' })).toBeVisible();
    expect(await screen.findByRole('row', { name: /#PED-10482/ })).toBeVisible();
    expect(totalOf('Em custódia')).toHaveTextContent('R$ 18.420,0023 pedidos');
    expect(totalOf('A liberar em 7 dias')).toHaveTextContent('R$ 6.180,009 pedidos entregues');
    expect(totalOf('Liberado no mês')).toHaveTextContent('R$ 41.250,0038 pedidos concluídos');
    expect(totalOf('Repasses pendentes')).toHaveTextContent('1Falha na transferência');
    expect(screen.getByLabelText('Período:')).toHaveDisplayValue('Últimos 30 dias');
    expect(api.list).toHaveBeenCalledWith(defaultFilters);
    expect(screen.getAllByRole('row')).toHaveLength(9);
    expect(screen.getByText('8 de 312 pedidos')).toBeVisible();
    expect(screen.getByText('Mostrando 1 a 8 de 312 pedidos')).toBeVisible();
  });

  it('CA1: cada linha mostra número, data, carta, comprador, vendedor, valor e status', async () => {
    renderPage();

    const row = await screen.findByRole('row', { name: /#PED-10482/ });
    expect(row).toHaveTextContent(
      '#PED-1048218/11/2026Charizard VMAX Shiny@gabriel12vendido por @slabvault_brR$ 1.788,40EntregueLibera em 25/11Ver',
    );
    expect(within(row).getByRole('button', { name: 'Ver o pedido #PED-10482' })).toBeVisible();
  });

  it('R4: a carta sem imagem aparece com o quadro vazio no lugar da foto', async () => {
    const [first, ...rest] = listRows;
    api.list.mockResolvedValue(
      ordersPage([{ ...first!, card: { ...first!.card, frontImageUrl: null } }, ...rest]),
    );
    renderPage();

    const row = await screen.findByRole('row', { name: /#PED-10482/ });
    expect(row.querySelector('img')).toBeNull();
    expect(within(row).getByText('Charizard VMAX Shiny')).toBeVisible();
    expect(rowOf('#PED-10479').querySelector('img')).toHaveAttribute(
      'src',
      'https://img/10479.png',
    );
  });

  it('CA1, CA21: mostra os selos e a linha de apoio de cada status, no fuso de Brasília', async () => {
    renderPage();
    await screen.findByRole('row', { name: /#PED-10482/ });

    expect(rowOf('#PED-10477')).toHaveTextContent('PagoAtrasadoSem etiqueta há 3 dias');
    expect(rowOf('#PED-10476')).toHaveTextContent('PagoPrazo até 18/11');
    expect(rowOf('#PED-10479')).toHaveTextContent('EnviadoCorreios PAC');
    expect(rowOf('#PED-10471')).toHaveTextContent('EntregueRepasse pendenteFalha na Stripe');
    expect(rowOf('#PED-10468')).toHaveTextContent('ConcluídoLiberado em 16/11');
    expect(rowOf('#PED-10460')).toHaveTextContent('CanceladoReembolsado');
    expect(rowOf('#PED-10458')).toHaveTextContent('12/11/2026');
    expect(rowOf('#PED-10458')).toHaveTextContent('Aguardando pagamentoReserva até 22:42');
  });

  it('CA2: a aba Entregue pede só os entregues, da página 1', async () => {
    const delivered = listRows.filter((row) => row.status === 'DELIVERED');
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Próximo' }));
    await waitFor(() => expect(api.list).toHaveBeenLastCalledWith({ ...defaultFilters, page: 2 }));
    api.list.mockResolvedValue(ordersPage(delivered, { total: 9, totalPages: 2 }));

    await userEvent.click(screen.getByRole('button', { name: 'Entregue (9)' }));

    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(3));
    expect(api.list).toHaveBeenLastCalledWith({ ...defaultFilters, tab: 'DELIVERED' });
    expect(screen.getByRole('button', { name: 'Entregue (9)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('CA2: a busca vai à API sem os espaços das pontas e volta para a página 1', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: '2' }));
    api.list.mockResolvedValue(ordersPage([listRows[2]!], { total: 1, totalPages: 1 }));

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar por pedido, comprador ou vendedor' }),
      '  thiago ',
    );

    expect(await screen.findByText('1 de 1 pedidos')).toBeVisible();
    expect(api.list).toHaveBeenLastCalledWith({ ...defaultFilters, q: 'thiago' });
    expect(api.list).not.toHaveBeenCalledWith({ ...defaultFilters, q: 'thiago', page: 2 });
    expect(screen.getAllByRole('row')).toHaveLength(2);
  });

  it('R6: a busca aceita até 100 caracteres, o limite da API', async () => {
    renderPage();
    const search = screen.getByRole('searchbox', {
      name: 'Buscar por pedido, comprador ou vendedor',
    });

    await userEvent.type(search, 'a'.repeat(105));

    expect(search).toHaveValue('a'.repeat(100));
  });

  it('CA20: o período muda a lista e as abas, e os totais continuam os mesmos', async () => {
    renderPage();
    await screen.findByRole('row', { name: /#PED-10482/ });
    api.list.mockResolvedValue(ordersPage(listRows, { counts: { ...emptyCounts, ALL: 313 } }));

    await userEvent.selectOptions(screen.getByLabelText('Período:'), 'Últimos 90 dias');

    expect(await screen.findByRole('button', { name: 'Todos (313)' })).toBeVisible();
    expect(api.list).toHaveBeenLastCalledWith({ ...defaultFilters, period: '90' });
    expect(api.summary).toHaveBeenCalledTimes(1);
    expect(totalOf('Em custódia')).toHaveTextContent('R$ 18.420,00');
  });

  it('R15: o período Todos manda all', async () => {
    renderPage();
    await screen.findByRole('row', { name: /#PED-10482/ });

    await userEvent.selectOptions(screen.getByLabelText('Período:'), 'Todos');

    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith({ ...defaultFilters, period: 'all' }),
    );
  });

  it('CA22: o pedido com problema relatado tem o selo e a aba própria', async () => {
    api.list.mockResolvedValue(ordersPage([problemRow, ...listRows.slice(0, 7)]));
    renderPage();

    expect(await screen.findByRole('row', { name: /#PED-10475/ })).toHaveTextContent(
      'EntregueProblema relatado',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Problema relatado (1)' }));

    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith({ ...defaultFilters, tab: 'PROBLEM_REPORTED' }),
    );
  });

  it('CA9: a busca sem resultado mostra o vazio, e Limpar filtros volta à lista dos 30 dias', async () => {
    renderPage();
    await screen.findByRole('row', { name: /#PED-10482/ });
    await userEvent.selectOptions(screen.getByLabelText('Período:'), 'Últimos 7 dias');
    api.list.mockResolvedValue(ordersPage([], { total: 0, totalPages: 0, counts: emptyCounts }));
    const search = screen.getByRole('searchbox', {
      name: 'Buscar por pedido, comprador ou vendedor',
    });

    await userEvent.type(search, 'PED-99999');

    expect(await screen.findByRole('heading', { name: 'Nenhum pedido encontrado' })).toBeVisible();
    expect(
      screen.getByText('Confira o número do pedido ou o nome de usuário, ou limpe os filtros.'),
    ).toBeVisible();
    expect(screen.getByText('0 de 0 pedidos')).toBeVisible();
    api.list.mockResolvedValue(ordersPage());
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(await screen.findByRole('row', { name: /#PED-10482/ })).toBeVisible();
    expect(api.list).toHaveBeenLastCalledWith(defaultFilters);
    expect(search).toHaveValue('');
    expect(screen.getByLabelText('Período:')).toHaveDisplayValue('Últimos 30 dias');
    expect(screen.getByRole('button', { name: 'Todos (312)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('CA3: Ver abre o detalhe do pedido no painel lateral, e Fechar volta para a lista', async () => {
    api.detail.mockResolvedValue(deliveredOrder);
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Ver o pedido #PED-10482' }));

    expect(await screen.findByRole('dialog', { name: '#PED-10482' })).toBeVisible();
    expect(api.detail).toHaveBeenCalledWith('o-10482');
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('CA4, CA18: cancelar pelo detalhe fecha o painel, avisa no topo e recarrega a lista e os totais', async () => {
    api.detail.mockResolvedValue(deliveredOrder);
    api.cancel.mockResolvedValue(canceledOrder);
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Ver o pedido #PED-10482' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar e reembolsar' }));

    await userEvent.type(screen.getByLabelText('Motivo (obrigatório)'), 'Carta chegou trocada.');
    await userEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Cancelar e reembolsar',
      }),
    );

    expect(await screen.findByText('Pedido #PED-10482 cancelado e reembolsado.')).toBeVisible();
    expect(screen.getByText('O comprador e o vendedor foram avisados por e-mail.')).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(api.summary).toHaveBeenCalledTimes(2));
    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('CA6, L8: liberar pelo detalhe avisa no topo que o vendedor recebeu o e-mail', async () => {
    api.detail.mockResolvedValue(deliveredOrder);
    api.release.mockResolvedValue(completedOrder);
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Ver o pedido #PED-10482' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Liberar agora' }));

    await userEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Liberar agora' }),
    );

    expect(await screen.findByText('Pagamento do pedido #PED-10482 liberado.')).toBeVisible();
    expect(screen.getByText('O vendedor foi avisado por e-mail.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText('Pagamento do pedido #PED-10482 liberado.')).not.toBeInTheDocument();
  });

  it('CA12: mostra o carregamento e, sem resposta, as abas sem quantidade e os totais com traço', () => {
    api.list.mockReturnValue(new Promise(() => undefined));
    api.summary.mockReturnValue(new Promise(() => undefined));
    renderPage();

    expect(screen.getByText('Carregando pedidos…')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Todos' })).toBeVisible();
    expect(totalOf('Em custódia')).toHaveTextContent('——');
    expect(totalOf('Repasses pendentes')).toHaveTextContent('—Falha na transferência');
  });

  it('CA12: com a API fora, mostra o erro e tenta de novo', async () => {
    api.list.mockRejectedValueOnce(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Erro interno.' }),
    );
    renderPage();

    expect(await screen.findByText('Não foi possível carregar os pedidos')).toBeVisible();
    expect(screen.getByText('Erro interno.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('row', { name: /#PED-10482/ })).toBeVisible();
  });

  it('R3: sem os totais, mostra o erro e tenta de novo', async () => {
    api.summary.mockRejectedValueOnce(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Totais fora.' }),
    );
    renderPage();

    expect(await screen.findByText('Não foi possível carregar os totais.')).toBeVisible();
    await userEvent.click(screen.getAllByRole('button', { name: 'Tentar de novo' })[0]!);

    expect(await screen.findByRole('region', { name: 'Em custódia' })).toHaveTextContent(
      'R$ 18.420,00',
    );
  });
});
