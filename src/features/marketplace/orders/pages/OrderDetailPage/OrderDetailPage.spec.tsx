import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { OrderDetail } from '../../orders.types';
import { awaitingOrder, completedOrder, deliveredOrder, orderWith } from '../../test/orderFixtures';
import { OrderDetailPage } from './OrderDetailPage';

const api = vi.hoisted(() => ({ get: vi.fn() }));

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
      { path: '/pedidos/:id/confirmar-recebimento', element: <p>Confirmar (CCD110)</p> },
      { path: '/ajuda', element: <p>Central de ajuda</p> },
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

  it('CA4: entregue mostra a data da liberação e "Confirmar recebimento", que leva à CCD110', async () => {
    renderDetail(deliveredOrder);

    expect(
      await screen.findByText(
        'O valor é liberado ao vendedor em 27/11/2026 ou assim que você confirmar o recebimento.',
      ),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Confirmar recebimento' }));

    expect(await screen.findByText('Confirmar (CCD110)')).toBeVisible();
  });

  it('CA15: "Falar com o suporte" abre a Central de ajuda, com o aviso antes dele', async () => {
    renderDetail(deliveredOrder);

    expect(
      await screen.findByText(
        /Se a carta chegou diferente do anúncio, não confirme: o suporte analisa/,
      ),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Falar com o suporte' }));

    expect(await screen.findByText('Central de ajuda')).toBeVisible();
  });

  it('CA4: concluído não tem o botão nem o aviso, e a etapa "Concluído" mostra a data e a hora', async () => {
    renderDetail(completedOrder);

    expect(
      await screen.findByText('27/11/2026 às 10:05 • valor liberado ao vendedor'),
    ).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Confirmar recebimento' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Falar com o suporte' })).not.toBeInTheDocument();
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
    expect(screen.queryByRole('link', { name: 'Confirmar recebimento' })).not.toBeInTheDocument();
  });

  it('CA13: pago diz que o vendedor vai enviar a carta', async () => {
    renderDetail(orderWith({ status: 'PAID', canConfirmReceipt: false }));

    expect(await screen.findByText('Status: Pago. O vendedor vai enviar a carta.')).toBeVisible();
  });

  it('CA7: cancelado por expiração mostra o motivo e não fala em reembolso', async () => {
    renderDetail(
      orderWith({
        status: 'CANCELED',
        cancelReason: 'pagamento não concluído',
        canConfirmReceipt: false,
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
