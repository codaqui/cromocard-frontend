import { describe, expect, it } from 'vitest';

import { timelineStepsOf } from './orders.timeline';
import { awaitingOrder, completedOrder, deliveredOrder, orderWith } from './test/orderFixtures';

const details = (order: Parameters<typeof timelineStepsOf>[0]) =>
  timelineStepsOf(order).map(({ label, done, detail }) => [label, done, detail]);

describe('timelineStepsOf', () => {
  it('CA3, CA4, CA16: entregue mostra data e hora de cada etapa, sem o final do cartão, e a data da liberação', () => {
    expect(details(deliveredOrder)).toEqual([
      ['Pago', true, '18/11/2026 às 14:32 • valor retido pela CromoCard'],
      ['Enviado', true, '19/11/2026 às 09:12 • Correios SEDEX • código AA123456789BR'],
      ['Entregue', true, '20/11/2026 às 10:05 • confirmado pela transportadora'],
      [
        'Concluído',
        false,
        'O valor é liberado ao vendedor em 27/11/2026 ou assim que você confirmar o recebimento.',
      ],
    ]);
  });

  it('CA4: concluído marca a última etapa com a data e a hora da liberação', () => {
    expect(details(completedOrder)[3]).toEqual([
      'Concluído',
      true,
      '27/11/2026 às 10:05 • valor liberado ao vendedor',
    ]);
  });

  it('CA13: aguardando pagamento tem todas as etapas pendentes, sem texto', () => {
    expect(
      timelineStepsOf(awaitingOrder).every(({ done, detail }) => !done && detail === null),
    ).toBe(true);
  });

  it('enviado sem código mostra só a data e o frete', () => {
    const shipped = orderWith({ trackingCode: null });

    expect(details(shipped)[1]?.[2]).toBe('19/11/2026 às 09:12 • Correios SEDEX');
  });
});
