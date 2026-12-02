import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { OrderDetail } from '../../orders.types';
import { awaitingOrder, completedOrder, deliveredOrder, orderWith } from '../../test/orderFixtures';
import { OrderDetailPage } from './OrderDetailPage';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

function renderDetail(order: OrderDetail | Error) {
  if (order instanceof Error) api.get.mockRejectedValue(order);
  else api.get.mockResolvedValue(order);
  return renderWithProviders({
    user: { id: 'ana', role: 'CUSTOMER' },
    initialPath: '/pedidos/o-messi',
    routes: [
      { path: '/pedidos/:id', element: <OrderDetailPage /> },
      { path: '/pedidos', element: <p>Lista de pedidos</p> },
    ],
  });
}

const tracking = () => screen.getByRole('region', { name: 'Acompanhamento' });
const summary = () => screen.getByRole('complementary', { name: 'Resumo' });

describe('OrderDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA3: o pedido entregue mostra cabeçalho, linha do tempo, rastreio, endereço, vendedor e valores', async () => {
    renderDetail(deliveredOrder);

    expect(await screen.findByRole('heading', { name: 'Lionel Messi', level: 1 })).toBeVisible();
    expect(api.get).toHaveBeenCalledWith('/orders/o-messi');
    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent(
      'Meus pedidos / #PED-88213',
    );
    expect(screen.getByText('Pedido #PED-88213 • 18/11/2026')).toBeVisible();
    expect(
      screen.getByText('Status: Entregue. Confira a carta e confirme o recebimento.'),
    ).toBeVisible();
    expect(
      within(tracking()).getByText('20/11/2026 às 10:05 • confirmado pela transportadora'),
    ).toBeVisible();
    expect(
      screen.getByText(
        'Gabriel Nascimento • Av. Paulista, 1800 - Apto 142 - Bela Vista, São Paulo - SP • CEP 01310-200',
      ),
    ).toBeVisible();
    expect(within(summary()).getByText('tiago_trocas')).toBeVisible();
    expect(within(summary()).getByText('R$ 1.750,00')).toBeVisible();
    expect(within(summary()).getByText('R$ 38,40')).toBeVisible();
    expect(within(summary()).getByText('R$ 1.788,40')).toBeVisible();
  });

  it('CA5, CA14: o link de rastreio abre a página da transportadora numa aba nova', async () => {
    renderDetail(deliveredOrder);

    const link = await screen.findByRole('link', { name: 'Acompanhar entrega nos Correios →' });
    expect(link).toHaveAttribute('href', 'https://rastreio/AA123456789BR');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('CA14: o pedido enviado pela Jadlog diz "na Jadlog"', async () => {
    renderDetail(
      orderWith({ status: 'SHIPPED', shippingMethod: 'Jadlog .Package', canConfirmReceipt: false }),
    );

    expect(
      await screen.findByRole('link', { name: 'Acompanhar entrega na Jadlog →' }),
    ).toBeVisible();
  });

  it('CA4, CCD110 CA1 e R4: entregue mostra a data da liberação e "Confirmar recebimento", que abre o diálogo', async () => {
    renderDetail(deliveredOrder);

    expect(
      await screen.findByText(
        'O valor é liberado ao vendedor em 27/11/2026 ou assim que você confirmar o recebimento.',
      ),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar recebimento' }));

    expect(screen.getByRole('alertdialog', { name: 'Confirmar recebimento?' })).toBeVisible();
  });

  it('CA4: concluído não tem o botão nem o aviso, e a etapa "Concluído" mostra a data e a hora', async () => {
    renderDetail(completedOrder);

    expect(
      await screen.findByText('27/11/2026 às 10:05 • valor liberado ao vendedor'),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Confirmar recebimento' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Relatar problema' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Se a carta chegou diferente do anúncio/)).not.toBeInTheDocument();
  });

  it('CA16: o Resumo mostra coleção • número, condição e a cidade do vendedor; "Pago" sem final do cartão', async () => {
    renderDetail(deliveredOrder);

    expect(
      await within(await screen.findByRole('complementary', { name: 'Resumo' })).findByText(
        'Copa do Mundo 2026 • Nº 10',
      ),
    ).toBeVisible();
    expect(within(summary()).getByText('Bom')).toBeVisible();
    expect(within(summary()).getByText('São Paulo - SP')).toBeVisible();
    expect(
      within(tracking()).getByText('18/11/2026 às 14:32 • valor retido pela CromoCard'),
    ).toBeVisible();
    expect(screen.queryByText(/cartão final/)).not.toBeInTheDocument();
  });

  it('CA13: aguardando pagamento mostra a orientação, sem rastreio e sem nenhuma ação', async () => {
    renderDetail(awaitingOrder);

    expect(
      await screen.findByText(
        'Status: Aguardando pagamento. Conclua o pagamento em até 30 minutos ou o pedido é cancelado.',
      ),
    ).toBeVisible();
    expect(within(tracking()).queryAllByText(/às/)).toHaveLength(0);
    expect(screen.queryByRole('link', { name: /Acompanhar entrega/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar recebimento' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Relatar problema' })).not.toBeInTheDocument();
  });

  it('CA13: pago diz que o vendedor vai enviar a carta', async () => {
    renderDetail(orderWith({ status: 'PAID', canConfirmReceipt: false, canReportProblem: false }));

    expect(await screen.findByText('Status: Pago. O vendedor vai enviar a carta.')).toBeVisible();
  });

  it('CA7: cancelado por expiração mostra o motivo e não fala em reembolso', async () => {
    renderDetail(
      orderWith({
        status: 'CANCELED',
        cancelReason: 'pagamento não concluído',
        canConfirmReceipt: false,
        canReportProblem: false,
        trackingUrl: null,
      }),
    );

    expect(
      await screen.findByText('Status: Cancelado. Motivo: pagamento não concluído.'),
    ).toBeVisible();
    expect(within(tracking()).getByText('Motivo: pagamento não concluído.')).toBeVisible();
    expect(screen.queryByText(/reembolsado/)).not.toBeInTheDocument();
  });

  it('CA7: cancelado pelo administrador depois de pago mostra o reembolso no cartão', async () => {
    renderDetail(
      orderWith({
        status: 'CANCELED',
        cancelReason: 'Vendedor não enviou a carta no prazo.',
        refunded: true,
        refundedAt: '2026-11-21T13:00:00Z',
        canConfirmReceipt: false,
        canReportProblem: false,
        trackingUrl: null,
      }),
    );

    expect(
      await screen.findByText(
        'O valor de R$ 1.788,40 foi reembolsado no seu cartão em 21/11/2026.',
      ),
    ).toBeVisible();
  });

  it('CA7: o motivo que já termina em ponto não ganha outro ponto', async () => {
    renderDetail(
      orderWith({
        status: 'CANCELED',
        cancelReason: 'Vendedor não enviou a carta no prazo.',
        canConfirmReceipt: false,
        canReportProblem: false,
      }),
    );

    expect(
      await screen.findByText('Status: Cancelado. Motivo: Vendedor não enviou a carta no prazo.'),
    ).toBeVisible();
    expect(
      within(tracking()).getByText('Motivo: Vendedor não enviou a carta no prazo.'),
    ).toBeVisible();
  });

  it('CA16: o vendedor sem nome de usuário aparece pelo nome no Resumo, como na lista', async () => {
    renderDetail(
      orderWith({
        seller: { username: null, name: 'Igor Colecionáveis', city: 'Porto Alegre', state: 'RS' },
      }),
    );

    expect(
      await within(await screen.findByRole('complementary', { name: 'Resumo' })).findByText(
        'Igor Colecionáveis',
      ),
    ).toBeVisible();
    expect(within(summary()).getByText('IG')).toBeVisible();
  });

  it('CA8: o pedido de outra pessoa (404) mostra "Pedido não encontrado." com a volta à lista', async () => {
    renderDetail(
      new ApiError({ status: 404, code: 'ORDER_NOT_FOUND', message: 'Pedido não encontrado' }),
    );

    expect(await screen.findByText('Pedido não encontrado.')).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Meus pedidos' }));

    expect(await screen.findByText('Lista de pedidos')).toBeVisible();
  });

  it('mostra o carregamento e, se a busca falha, o erro', async () => {
    renderDetail(new Error('falhou'));

    expect(screen.getByRole('status')).toHaveTextContent('Carregando o pedido…');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o pedido.',
    );
  });
});

const reportedAt = '2026-11-21T13:00:00Z';
const reportedOrder = orderWith({ canReportProblem: false, problemReportedAt: reportedAt });
const shippedOrder = orderWith({
  status: 'SHIPPED',
  timeline: { ...deliveredOrder.timeline, deliveredAt: null },
  releaseAt: null,
  canConfirmReceipt: false,
});

const confirmDialog = () => screen.getByRole('alertdialog', { name: 'Confirmar recebimento?' });
const openConfirmDialog = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Confirmar recebimento' }));
const confirmInDialog = () =>
  userEvent.click(within(confirmDialog()).getByRole('button', { name: 'Confirmar recebimento' }));
const openProblemModal = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Relatar problema' }));
const problemModal = () => screen.getByRole('dialog', { name: 'Relatar problema' });

describe('OrderDetailPage — CCD110', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA20: confirmado, o diálogo fecha, aparece o aviso e o detalhe recarrega Concluído', async () => {
    renderDetail(deliveredOrder);
    api.post.mockResolvedValue(completedOrder);

    await openConfirmDialog();
    api.get.mockResolvedValue(completedOrder);
    await confirmInDialog();

    expect(
      await screen.findByText('Recebimento confirmado. O valor foi liberado ao vendedor.'),
    ).toBeVisible();
    expect(api.post).toHaveBeenCalledWith('/orders/o-messi/confirm-receipt');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByText('Status: Concluído. O valor foi liberado ao vendedor.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Confirmar recebimento' })).not.toBeInTheDocument();
  });

  it('CA6: "Cancelar" fecha o diálogo, nada é confirmado e o pedido continua Entregue', async () => {
    renderDetail(deliveredOrder);

    await openConfirmDialog();
    await userEvent.click(within(confirmDialog()).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
    expect(
      screen.getByText('Status: Entregue. Confira a carta e confirme o recebimento.'),
    ).toBeVisible();
  });

  it('CA12: confirmando, o botão fica em "Aguarde…" e o segundo clique não chama a API de novo', async () => {
    renderDetail(deliveredOrder);
    api.post.mockReturnValue(new Promise(() => undefined));

    await openConfirmDialog();
    await confirmInDialog();
    const confirming = within(confirmDialog()).getByRole('button', { name: 'Aguarde…' });
    await userEvent.click(confirming);

    expect(confirming).toBeDisabled();
    expect(api.post).toHaveBeenCalledOnce();
  });

  it('CA12: no 502, o diálogo continua aberto com o texto de tentar de novo e o pedido continua Entregue', async () => {
    renderDetail(deliveredOrder);
    api.post.mockRejectedValue(
      new ApiError({ status: 502, code: 'PAYMENT_PROVIDER_ERROR', message: 'Stripe fora do ar' }),
    );

    await openConfirmDialog();
    await confirmInDialog();

    expect(await within(confirmDialog()).findByRole('alert')).toHaveTextContent(
      'Não foi possível confirmar agora. Tente de novo em instantes.',
    );
    expect(
      screen.getByText('Status: Entregue. Confira a carta e confirme o recebimento.'),
    ).toBeVisible();
  });

  it('CA21: no 422 da conta do vendedor, o diálogo mostra a mensagem da API', async () => {
    const message =
      'A conta de recebimento do vendedor ainda não está pronta. O valor fica retido e é liberado assim que ela estiver.';
    renderDetail(deliveredOrder);
    api.post.mockRejectedValue(
      new ApiError({ status: 422, code: 'STRIPE_ACCOUNT_NOT_READY', message }),
    );

    await openConfirmDialog();
    await confirmInDialog();

    expect(await within(confirmDialog()).findByRole('alert')).toHaveTextContent(message);
  });

  it('CA15: o pedido Enviado mostra o aviso com "Relatar problema", sem "Confirmar recebimento"', async () => {
    renderDetail(shippedOrder);

    expect(
      await screen.findByText(
        /Se a carta chegou diferente do anúncio, não confirme: o suporte analisa e pode devolver seu dinheiro\./,
      ),
    ).toBeVisible();
    expect(within(summary()).getByRole('button', { name: 'Relatar problema' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Confirmar recebimento' })).not.toBeInTheDocument();
  });

  it('CA15: "Relatar problema" abre o modal com o campo e o contador, e "Cancelar" fecha sem gravar', async () => {
    renderDetail(deliveredOrder);

    await openProblemModal();
    expect(within(problemModal()).getByLabelText('Descreva o problema')).toBeVisible();
    expect(within(problemModal()).getByText('0/500')).toBeVisible();
    await userEvent.click(within(problemModal()).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('CA16: confirmar o relato vazio mostra "Descreva o problema." e não grava', async () => {
    renderDetail(deliveredOrder);

    await openProblemModal();
    await userEvent.click(within(problemModal()).getByRole('button', { name: 'Relatar problema' }));

    expect(await within(problemModal()).findByText('Descreva o problema.')).toBeVisible();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('CA17: relatado, aparece o aviso, o status vira a frase com a data do relato e o aviso com o link some', async () => {
    renderDetail(deliveredOrder);
    api.post.mockResolvedValue(reportedOrder);

    await openProblemModal();
    await userEvent.type(
      within(problemModal()).getByLabelText('Descreva o problema'),
      '  A carta chegou com a borda dobrada.  ',
    );
    api.get.mockResolvedValue(reportedOrder);
    await userEvent.click(within(problemModal()).getByRole('button', { name: 'Relatar problema' }));

    expect(
      await screen.findByText('Problema relatado. O pagamento fica retido até o suporte analisar.'),
    ).toBeVisible();
    expect(api.post).toHaveBeenCalledWith('/orders/o-messi/problem', {
      description: 'A carta chegou com a borda dobrada.',
    });
    expect(
      screen.getByText(
        'Status: Problema relatado. O pagamento fica retido até o suporte analisar. Relatado em 21/11/2026 às 10:00.',
      ),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Relatar problema' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Se a carta chegou diferente do anúncio/)).not.toBeInTheDocument();
  });

  it('CA18: o relato recusado pela API mostra a mensagem dentro do modal', async () => {
    renderDetail(deliveredOrder);
    api.post.mockRejectedValue(
      new ApiError({
        status: 422,
        code: 'PROBLEM_ALREADY_REPORTED',
        message: 'O problema deste pedido já foi relatado.',
      }),
    );

    await openProblemModal();
    await userEvent.type(within(problemModal()).getByLabelText('Descreva o problema'), 'De novo');
    await userEvent.click(within(problemModal()).getByRole('button', { name: 'Relatar problema' }));

    expect(await within(problemModal()).findByRole('alert')).toHaveTextContent(
      'O problema deste pedido já foi relatado.',
    );
  });

  it('R17: com problema relatado, o pedido Entregue ainda pode ser confirmado, sem o aviso nem a data da liberação', async () => {
    renderDetail(orderWith({ ...reportedOrder, releaseAt: null }));

    expect(
      await screen.findByText(
        'Status: Problema relatado. O pagamento fica retido até o suporte analisar. Relatado em 21/11/2026 às 10:00.',
      ),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Confirmar recebimento' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Relatar problema' })).not.toBeInTheDocument();
    expect(screen.queryByText(/O valor é liberado ao vendedor em/)).not.toBeInTheDocument();
  });
});
