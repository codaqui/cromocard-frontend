import { describe, expect, it } from 'vitest';

import {
  carrierPhraseOf,
  cardSubtitleOf,
  deliveryAddressOf,
  formatOrderDate,
  formatOrderDateTime,
  orderHeadlineOf,
  orderStatusLineOf,
  sellerHandleOf,
  sellerLocationOf,
} from './orders.format';
import { orderTabLabel, statusSubtitleOf } from './orders.labels';
import { deliveredOrder } from './test/orderFixtures';

describe('orders.format', () => {
  it('mostra data e hora no fuso de São Paulo, no formato do frame', () => {
    expect(formatOrderDate('2026-11-18T17:30:00Z')).toBe('18/11/2026');
    expect(formatOrderDateTime('2026-11-20T13:05:00Z')).toBe('20/11/2026 às 10:05');
  });

  it('CA14: o link diz "nos Correios" para o frete dos Correios e "na Jadlog" para a Jadlog', () => {
    expect(carrierPhraseOf('Correios SEDEX')).toBe('nos Correios');
    expect(carrierPhraseOf('Correios PAC')).toBe('nos Correios');
    expect(carrierPhraseOf('Jadlog .Package')).toBe('na Jadlog');
  });

  it('CA3: monta o cabeçalho, o endereço com o comprador e a carta com coleção e número', () => {
    expect(orderHeadlineOf(deliveredOrder)).toBe('Pedido #PED-88213 • 18/11/2026');
    expect(deliveryAddressOf(deliveredOrder)).toBe(
      'Gabriel Nascimento • Av. Paulista, 1800 - Apto 142 - Bela Vista, São Paulo - SP • CEP 01310-200',
    );
    expect(cardSubtitleOf(deliveredOrder.card)).toBe('Copa do Mundo 2026 • Nº 10');
    expect(cardSubtitleOf({ ...deliveredOrder.card, albumName: null, number: null })).toBe('');
  });

  it('CA16: mostra a cidade do vendedor só quando ela existe', () => {
    expect(sellerLocationOf(deliveredOrder.seller)).toBe('São Paulo - SP');
    expect(sellerLocationOf({ ...deliveredOrder.seller, city: null })).toBeNull();
  });

  it('mostra o vendedor como @usuario e, sem nome de usuário, pelo nome', () => {
    expect(sellerHandleOf({ username: 'tiago_trocas', name: 'Tiago' })).toBe('@tiago_trocas');
    expect(sellerHandleOf({ username: null, name: 'Tiago' })).toBe('Tiago');
  });
});

describe('orders.labels', () => {
  it('CA13: cada status tem a sua frase de orientação, no formato do frame', () => {
    expect(statusSubtitleOf('AWAITING_PAYMENT', null)).toBe(
      'Status: Aguardando pagamento. Conclua o pagamento em até 30 minutos ou o pedido é cancelado.',
    );
    expect(statusSubtitleOf('PAID', null)).toBe('Status: Pago. O vendedor vai enviar a carta.');
    expect(statusSubtitleOf('SHIPPED', null)).toBe(
      'Status: Enviado. Acompanhe a entrega pela transportadora.',
    );
    expect(statusSubtitleOf('DELIVERED', null)).toBe(
      'Status: Entregue. Confira a carta e confirme o recebimento.',
    );
    expect(statusSubtitleOf('COMPLETED', null)).toBe(
      'Status: Concluído. O valor foi liberado ao vendedor.',
    );
    expect(statusSubtitleOf('CANCELED', 'pagamento não concluído')).toBe(
      'Status: Cancelado. Motivo: pagamento não concluído.',
    );
    expect(statusSubtitleOf('CANCELED', null)).toBe('Status: Cancelado. Motivo: —.');
    expect(statusSubtitleOf('CANCELED', 'Vendedor não enviou a carta no prazo.')).toBe(
      'Status: Cancelado. Motivo: Vendedor não enviou a carta no prazo.',
    );
  });

  it('CA2: as abas mostram a quantidade entre parênteses', () => {
    expect(orderTabLabel('ALL', 12)).toBe('Todos (12)');
    expect(orderTabLabel('AWAITING_PAYMENT', 1)).toBe('Aguardando pagamento (1)');
  });

  it('CCD110 CA17: com problema relatado no pedido enviado ou entregue, o status vira a frase com a data do relato', () => {
    const problemReportedAt = '2026-11-21T13:00:00Z';
    const expected =
      'Status: Problema relatado. O pagamento fica retido até o suporte analisar. Relatado em 21/11/2026 às 10:00.';

    expect(orderStatusLineOf({ ...deliveredOrder, problemReportedAt })).toBe(expected);
    expect(orderStatusLineOf({ ...deliveredOrder, status: 'SHIPPED', problemReportedAt })).toBe(
      expected,
    );
  });

  it('CCD110 CA20: concluído ou cancelado depois do relato volta ao status do pedido; sem relato, nada muda', () => {
    const problemReportedAt = '2026-11-21T13:00:00Z';

    expect(orderStatusLineOf({ ...deliveredOrder, status: 'COMPLETED', problemReportedAt })).toBe(
      'Status: Concluído. O valor foi liberado ao vendedor.',
    );
    expect(
      orderStatusLineOf({
        ...deliveredOrder,
        status: 'CANCELED',
        cancelReason: 'Carta não chegou',
        problemReportedAt,
      }),
    ).toBe('Status: Cancelado. Motivo: Carta não chegou.');
    expect(orderStatusLineOf(deliveredOrder)).toBe(
      'Status: Entregue. Confira a carta e confirme o recebimento.',
    );
  });
});
