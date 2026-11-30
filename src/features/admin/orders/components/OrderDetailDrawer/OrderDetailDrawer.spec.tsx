import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { adminOrdersApi } from '../../admin-orders.api';
import type { AdminOrderDetail } from '../../admin-orders.types';
import {
  awaitingOrder,
  canceledOrder,
  completedOrder,
  deliveredOrder,
  paidOrder,
  problemOrder,
} from '../../test/adminOrderFixtures';
import { OrderDetailDrawer } from './OrderDetailDrawer';

vi.mock('../../admin-orders.api', () => ({
  adminOrdersApi: { detail: vi.fn(), cancel: vi.fn(), release: vi.fn() },
}));

const api = vi.mocked(adminOrdersApi);

const onDone = vi.fn();

function renderDrawer(order: AdminOrderDetail | null = deliveredOrder, onClose = vi.fn()) {
  if (order) api.detail.mockResolvedValue(order);
  const drawer = <OrderDetailDrawer orderId="o-10482" onClose={onClose} onDone={onDone} />;
  renderWithProviders({
    routes: [{ path: '/', element: drawer }],
    initialPath: '/',
    user: { id: 'admin-1', role: 'ADMIN' },
  });
  return onClose;
}

const block = (name: string) => screen.getByRole('region', { name });

const valueOf = (blockName: string, label: string) =>
  within(block(blockName)).getByText(label).nextElementSibling;

describe('OrderDetailDrawer (CCD111)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA3: mostra o número com o selo, a carta e a linha do tempo do pedido entregue', async () => {
    renderDrawer();

    const dialog = await screen.findByRole('dialog', { name: '#PED-10482' });
    expect(within(dialog).getByText('Pedido')).toBeVisible();
    expect(screen.getByRole('heading', { name: '#PED-10482' }).parentElement).toHaveTextContent(
      '#PED-10482Entregue',
    );
    expect(screen.getByText('Pokémon TCG • Espada & Escudo • Near Mint')).toBeVisible();
    expect(within(block('Linha do tempo')).getAllByRole('listitem')).toHaveLength(4);
    expect(block('Linha do tempo')).toHaveTextContent(
      'Pago14/11/2026 às 10:32Etiqueta gerada e enviado15/11/2026 às 09:10 • Correios SEDEXEntregue18/11/2026 às 14:05 • confirmado pelo rastreioLiberação automáticaPrevista para 25/11/2026 (7 dias após a entrega)',
    );
  });

  it('CA3: o pagamento mostra os valores, a taxa de 5%, o líquido e a cobrança na Stripe', async () => {
    renderDrawer();
    await screen.findByRole('region', { name: 'Pagamento' });

    expect(valueOf('Pagamento', 'Carta')).toHaveTextContent('R$ 1.750,00');
    expect(valueOf('Pagamento', 'Frete (Correios SEDEX)')).toHaveTextContent('R$ 38,40');
    expect(valueOf('Pagamento', 'Total pago pelo comprador')).toHaveTextContent('R$ 1.788,40');
    expect(valueOf('Pagamento', 'Taxa CromoCard (5%)')).toHaveTextContent('− R$ 87,50');
    expect(valueOf('Pagamento', 'Líquido do vendedor')).toHaveTextContent('R$ 1.662,50');
    expect(valueOf('Pagamento', 'Pagamento na Stripe')).toHaveTextContent('ch_3QK2…8fA');
    expect(valueOf('Pagamento', 'Pagamento na Stripe')).toHaveAttribute(
      'title',
      'ch_3QK2Lm9xYz8fA',
    );
    expect(valueOf('Pagamento', 'Transferência')).toHaveTextContent('Aguardando liberação');
  });

  it('CA3: o envio mostra o serviço, o código e o link do rastreio, e as pessoas com o @', async () => {
    renderDrawer();
    await screen.findByRole('region', { name: 'Envio' });

    expect(valueOf('Envio', 'Serviço')).toHaveTextContent('Correios SEDEX');
    expect(valueOf('Envio', 'Código de rastreio')).toHaveTextContent('AA123456789BR');
    expect(screen.getByRole('link', { name: 'Abrir rastreio no Melhor Envio ↗' })).toHaveAttribute(
      'href',
      'https://melhorenvio.com.br/rastreio/AA123456789BR',
    );
    expect(block('Comprador e vendedor')).toHaveTextContent(
      'GAGabriel SouzaComprador • @gabriel12SLSlab Vault TradingVendedor • @slabvault_br • conta Stripe pronta',
    );
  });

  it('CA7: o pedido entregue oferece as duas ações, com o aviso de até quando dá para cancelar', async () => {
    renderDrawer();

    expect(await screen.findByRole('button', { name: 'Cancelar e reembolsar' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Liberar agora' })).toBeVisible();
    expect(
      screen.getByText(
        'Cancelar e reembolsar fica disponível até a liberação. Depois de Concluído, o pedido não tem mais ações.',
      ),
    ).toBeVisible();
  });

  it('CA7: o pedido pago só pode ser cancelado, e o envio ainda não tem rastreio', async () => {
    renderDrawer(paidOrder);

    expect(await screen.findByRole('button', { name: 'Cancelar e reembolsar' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Liberar agora' })).not.toBeInTheDocument();
    expect(valueOf('Envio', 'Código de rastreio')).toHaveTextContent('—');
    expect(screen.queryByRole('link', { name: /Abrir rastreio/ })).not.toBeInTheDocument();
  });

  it.each([
    ['concluído', completedOrder],
    ['cancelado', canceledOrder],
  ])('CA8: o pedido %s não tem ações e mostra o aviso de encerrado', async (_, order) => {
    renderDrawer(order);

    expect(await screen.findByText('Pedido encerrado: não há ações disponíveis.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Cancelar e reembolsar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Liberar agora' })).not.toBeInTheDocument();
  });

  it('R7: o concluído mostra a transferência feita', async () => {
    renderDrawer(completedOrder);
    await screen.findByRole('region', { name: 'Pagamento' });

    expect(valueOf('Pagamento', 'Transferência')).toHaveTextContent('tr_1QK2…7Bc');
  });

  it('CA8: o aguardando pagamento não mostra ações nem o aviso, e ainda não tem cobrança', async () => {
    renderDrawer(awaitingOrder);
    await screen.findByRole('region', { name: 'Pagamento' });

    expect(screen.queryByRole('button', { name: 'Cancelar e reembolsar' })).not.toBeInTheDocument();
    expect(
      screen.queryByText('Pedido encerrado: não há ações disponíveis.'),
    ).not.toBeInTheDocument();
    expect(valueOf('Pagamento', 'Pagamento na Stripe')).toHaveTextContent('—');
  });

  it('CA22: o problema relatado aparece com a descrição e a data, e as duas ações continuam', async () => {
    renderDrawer(problemOrder);

    expect(await screen.findByRole('region', { name: 'Problema relatado' })).toHaveTextContent(
      'A carta chegou com a quina amassada.Relatado em 18/11/2026 às 22:10',
    );
    expect(screen.getByRole('button', { name: 'Liberar agora' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cancelar e reembolsar' })).toBeVisible();
  });

  it('CA22: depois de resolvido, o relato continua no detalhe como histórico, ao lado do aviso de encerrado', async () => {
    renderDrawer({ ...completedOrder, problem: problemOrder.problem });

    expect(await screen.findByRole('region', { name: 'Problema relatado' })).toHaveTextContent(
      'A carta chegou com a quina amassada.',
    );
    expect(screen.getByText('Pedido encerrado: não há ações disponíveis.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Liberar agora' })).not.toBeInTheDocument();
  });

  it('R18: o vendedor sem nome de usuário e sem conta pronta aparece só com o nome', async () => {
    renderDrawer({
      ...deliveredOrder,
      seller: { ...deliveredOrder.seller, username: null, stripeAccountReady: false },
    });

    expect(await screen.findByRole('region', { name: 'Comprador e vendedor' })).toHaveTextContent(
      'Slab Vault TradingVendedor',
    );
    expect(screen.queryByText(/conta Stripe pronta/)).not.toBeInTheDocument();
  });

  it('CA12: mostra o carregamento e, com a API fora, o erro com Tentar de novo', async () => {
    api.detail
      .mockRejectedValueOnce(new ApiError({ status: 500, code: 'X', message: 'Detalhe fora.' }))
      .mockResolvedValue(deliveredOrder);
    renderDrawer(null);

    expect(screen.getByRole('status')).toHaveTextContent('Carregando o pedido…');
    expect(await screen.findByText('Não foi possível carregar o pedido')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('dialog', { name: '#PED-10482' })).toBeVisible();
  });

  it('fecha pelo botão Fechar', async () => {
    const onClose = renderDrawer();
    await screen.findByRole('dialog', { name: '#PED-10482' });

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('CA4: Cancelar e reembolsar abre o diálogo do pedido, e Voltar o fecha sem cancelar', async () => {
    renderDrawer();

    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar e reembolsar' }));

    const dialog = screen.getByRole('alertdialog', {
      name: 'Cancelar e reembolsar o pedido #PED-10482?',
    });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Voltar' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.cancel).not.toHaveBeenCalled();
  });

  it('CA6: Liberar agora confirma e devolve o aviso de sucesso para a página', async () => {
    api.release.mockResolvedValue(completedOrder);
    renderDrawer();

    await userEvent.click(await screen.findByRole('button', { name: 'Liberar agora' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Liberar o pagamento agora?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Liberar agora' }));

    await waitFor(() =>
      expect(onDone).toHaveBeenCalledWith({
        message: 'Pagamento do pedido #PED-10482 liberado.',
        detail: 'O vendedor foi avisado por e-mail.',
      }),
    );
  });

  it('CA8, CA25: o pedido que fechou no meio do caminho mostra o erro e troca as ações pelo aviso', async () => {
    api.release.mockRejectedValue(
      new ApiError({
        status: 422,
        code: 'ORDER_ALREADY_CLOSED',
        message: 'Pedido encerrado: não há ações disponíveis.',
      }),
    );
    renderDrawer();
    await userEvent.click(await screen.findByRole('button', { name: 'Liberar agora' }));
    api.detail.mockResolvedValue(completedOrder);

    const dialog = screen.getByRole('alertdialog', { name: 'Liberar o pagamento agora?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Liberar agora' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Pedido encerrado: não há ações disponíveis.',
    );
    await waitFor(() => expect(screen.getAllByText(/Pedido encerrado/)).toHaveLength(2));
    expect(screen.queryByRole('button', { name: 'Cancelar e reembolsar' })).not.toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });
});
