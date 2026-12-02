import { describe, expect, it } from 'vitest';

import { labelTexts, salesTexts } from './sales.labels';
import {
  buyerInitialsOf,
  cardTitleOf,
  deliveryLinesOf,
  dimensionsOf,
  formatDay,
  hoursLeftOf,
  orderCodeOf,
  saleDateOf,
  senderAddressOf,
  weightOf,
} from './sales.format';
import { NOW, saleDetailWith } from './test/salesFixtures';

describe('sales.format (CCD109)', () => {
  it('CA1: conta as horas inteiras que faltam do prazo e não fica negativo', () => {
    expect(hoursLeftOf('2026-11-21T13:00:00Z', NOW)).toBe(47);
    expect(hoursLeftOf('2026-11-19T10:00:00Z', NOW)).toBe(0);
  });

  it('mostra a data da venda como hoje, ontem ou o dia, no fuso de São Paulo', () => {
    expect(saleDateOf('2026-11-19T13:48:00Z', NOW)).toBe('Hoje, 10:48');
    expect(saleDateOf('2026-11-18T21:12:00Z', NOW)).toBe('Ontem, 18:12');
    expect(saleDateOf('2026-11-08T15:00:00Z', NOW)).toBe('08/11/2026');
  });

  it('CA18: formata o dia limite da postagem', () => {
    expect(formatDay('2026-11-21T12:48:00Z')).toBe('21/11/2026');
  });

  it('usa o número do pedido com cinco dígitos e o número da carta no título', () => {
    expect(orderCodeOf(42)).toBe('#PED-00042');
    expect(cardTitleOf({ name: 'Charizard VMAX Shiny', number: 'SV107' })).toBe(
      'Charizard VMAX Shiny #SV107',
    );
    expect(cardTitleOf({ name: 'Pikachu', number: null })).toBe('Pikachu');
    expect(buyerInitialsOf('Ana Beatriz L.')).toBe('AB');
    expect(buyerInitialsOf('Juliana M.')).toBe('JM');
  });

  it('CA2: descreve o pacote, o remetente e o endereço de entrega como no frame', () => {
    const sale = saleDetailWith();

    expect(dimensionsOf(sale.package)).toBe('16 × 11 × 2 cm');
    expect(weightOf(sale.package)).toBe('100 g');
    expect(
      senderAddressOf({ street: 'Rua Augusta', number: '900', city: 'São Paulo', state: 'SP' }),
    ).toBe('Rua Augusta, 900 - São Paulo - SP');
    expect(deliveryLinesOf(sale.shippingAddress)).toEqual([
      'Rua Augusta, 1200 - Apto 81 - Consolação',
      'São Paulo - SP • CEP 01304-001',
    ]);
    expect(deliveryLinesOf({ ...sale.shippingAddress, complement: null })[0]).toBe(
      'Rua Augusta, 1200 - Consolação',
    );
  });
});

describe('sales.labels (CCD109)', () => {
  it('CA14: junta as transportadoras como no cartão', () => {
    expect(salesTexts.cards.carriers(['Correios', 'Jadlog'])).toBe('Correios e Jadlog');
    expect(salesTexts.cards.carriers(['Correios'])).toBe('Correios');
    expect(salesTexts.cards.carriers(['A', 'B', 'C'])).toBe('A, B e C');
  });

  it('CA17: o aviso usa os dias da liberação vindos da API', () => {
    expect(labelTexts.notice('R$ 1.662,50', 7)).toContain('ou 7 dias após a entrega.');
    expect(labelTexts.notice('R$ 1.662,50', 1)).toContain('ou 1 dia após a entrega.');
    expect(labelTexts.notice('R$ 1.662,50', 0)).toContain('ou logo após a entrega.');
  });

  it('CA20: lista os dados do remetente que faltam', () => {
    expect(labelTexts.senderMissing(['phone'])).toBe(
      'Para gerar a etiqueta, complete no seu Perfil: telefone.',
    );
    expect(labelTexts.senderMissing(['cpf', 'phone', 'address'])).toBe(
      'Para gerar a etiqueta, complete no seu Perfil: CPF, telefone e endereço principal.',
    );
  });
});
