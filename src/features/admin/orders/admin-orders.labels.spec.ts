import { describe, expect, it } from 'vitest';

import {
  adminOrderPeriods,
  adminOrderTabLabel,
  adminOrdersTexts as texts,
  orderDetailTexts,
} from './admin-orders.labels';

describe('admin-orders.labels', () => {
  it('R6, R17: nomeia as abas com a quantidade, de Todos a Problema relatado', () => {
    expect(adminOrderTabLabel('ALL', 312)).toBe('Todos (312)');
    expect(adminOrderTabLabel('AWAITING_PAYMENT', 2)).toBe('Aguardando pagamento (2)');
    expect(adminOrderTabLabel('PROBLEM_REPORTED', 1)).toBe('Problema relatado (1)');
  });

  it('CA12: enquanto a lista carrega, a aba aparece sem a quantidade', () => {
    expect(adminOrderTabLabel('PAID')).toBe('Pago');
  });

  it('R15: oferece 7, 30 e 90 dias e Todos no período', () => {
    expect(adminOrderPeriods.map(({ label }) => label)).toEqual([
      'Últimos 7 dias',
      'Últimos 30 dias',
      'Últimos 90 dias',
      'Todos',
    ]);
  });

  it('R3: escreve as linhas dos totais no singular e no plural', () => {
    expect(texts.custodyHint(1)).toBe('1 pedido');
    expect(texts.custodyHint(23)).toBe('23 pedidos');
    expect(texts.toReleaseHint(1)).toBe('1 pedido entregue');
    expect(texts.toReleaseHint(9)).toBe('9 pedidos entregues');
    expect(texts.releasedHint(1)).toBe('1 pedido concluído');
    expect(texts.releasedHint(38)).toBe('38 pedidos concluídos');
  });

  it('R5, R7: conta os dias no singular e no plural', () => {
    expect(texts.noLabelFor(1)).toBe('Sem etiqueta há 1 dia');
    expect(texts.noLabelFor(3)).toBe('Sem etiqueta há 3 dias');
    expect(orderDetailTexts.releaseForecast('25/11/2026', 1)).toBe(
      'Prevista para 25/11/2026 (1 dia após a entrega)',
    );
  });
});
