import { describe, expect, it } from 'vitest';

import { timelineStepsOf } from './admin-orders.timeline';
import {
  awaitingOrder,
  canceledOrder,
  completedOrder,
  deliveredOrder,
  paidOrder,
  problemOrder,
} from './test/adminOrderFixtures';

const summaryOf = (order: Parameters<typeof timelineStepsOf>[0]) =>
  timelineStepsOf(order).map(({ label, detail, state }) => [label, detail, state]);

describe('admin-orders.timeline', () => {
  it('CA3: o entregue mostra pago, enviado e entregue com as datas de Brasília e a previsão da liberação', () => {
    expect(summaryOf(deliveredOrder)).toEqual([
      ['Pago', '14/11/2026 às 10:32', 'done'],
      ['Etiqueta gerada e enviado', '15/11/2026 às 09:10 • Correios SEDEX', 'done'],
      ['Entregue', '18/11/2026 às 14:05 • confirmado pelo rastreio', 'done'],
      ['Liberação automática', 'Prevista para 25/11/2026 (7 dias após a entrega)', 'current'],
    ]);
  });

  it('R7: o pago marca o envio como a próxima etapa e deixa as outras pendentes, sem texto', () => {
    expect(summaryOf(paidOrder)).toEqual([
      ['Pago', '14/11/2026 às 10:32', 'done'],
      ['Etiqueta gerada e enviado', null, 'current'],
      ['Entregue', null, 'pending'],
      ['Liberação automática', null, 'pending'],
    ]);
  });

  it('R7: o concluído mostra quando o pagamento foi liberado', () => {
    expect(summaryOf(completedOrder).at(-1)).toEqual([
      'Liberação automática',
      'Liberado em 21/11/2026 às 10:00',
      'done',
    ]);
  });

  it('R7: o cancelado mostra quando foi reembolsado, sem etapa atual', () => {
    expect(summaryOf(canceledOrder).at(-1)).toEqual([
      'Liberação automática',
      'Cancelado e reembolsado em 19/11/2026 às 23:15',
      'pending',
    ]);
  });

  it('R17: com problema relatado, a liberação aparece sem data', () => {
    expect(summaryOf(problemOrder).at(-1)).toEqual(['Liberação automática', null, 'current']);
  });

  it('R12: o aguardando pagamento tem o pagamento como etapa atual', () => {
    expect(summaryOf(awaitingOrder)[0]).toEqual(['Pago', null, 'current']);
  });
});
