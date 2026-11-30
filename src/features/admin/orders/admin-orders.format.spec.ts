import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api-error';

import {
  actionErrorMessageOf,
  buyerLineOf,
  cardLineOf,
  flagsOf,
  formatDayMonth,
  formatTime,
  personHandleOf,
  sellerLineOf,
  shortStripeIdOf,
  soldByOf,
  statusDetailTextOf,
} from './admin-orders.format';
import { deliveredOrder } from './test/adminOrderFixtures';

describe('admin-orders.format', () => {
  it('usa o fuso de Brasília no dia e na hora, mesmo quando a data em UTC é outra', () => {
    expect(formatDayMonth('2026-11-26T02:00:00Z')).toBe('25/11');
    expect(formatTime('2026-11-13T01:42:00Z')).toBe('22:42');
  });

  it('CA21: escreve a linha de apoio de cada status', () => {
    expect(statusDetailTextOf({ kind: 'RESERVED_UNTIL', at: '2026-11-12T13:42:00Z' })).toBe(
      'Reserva até 10:42',
    );
    expect(statusDetailTextOf({ kind: 'SHIP_BY', at: '2026-11-19T02:30:00Z' })).toBe(
      'Prazo até 18/11',
    );
    expect(statusDetailTextOf({ kind: 'NO_LABEL_FOR', days: 3 })).toBe('Sem etiqueta há 3 dias');
    expect(statusDetailTextOf({ kind: 'SHIPPED_VIA', service: 'Correios PAC' })).toBe(
      'Correios PAC',
    );
    expect(statusDetailTextOf({ kind: 'RELEASES_ON', at: '2026-11-26T02:00:00Z' })).toBe(
      'Libera em 25/11',
    );
    expect(statusDetailTextOf({ kind: 'TRANSFER_FAILED' })).toBe('Falha na Stripe');
    expect(statusDetailTextOf({ kind: 'RELEASED_ON', at: '2026-11-16T15:00:00Z' })).toBe(
      'Liberado em 16/11',
    );
    expect(statusDetailTextOf({ kind: 'REFUNDED' })).toBe('Reembolsado');
  });

  it('R17: o Entregue com problema relatado não tem linha de apoio', () => {
    expect(statusDetailTextOf(null)).toBeNull();
  });

  it('R5, R16, R17: lista os selos do pedido na ordem da tela', () => {
    expect(flagsOf({ late: true, releasePending: false, problemReported: false })).toEqual([
      'late',
    ]);
    expect(flagsOf({ late: false, releasePending: true, problemReported: true })).toEqual([
      'releasePending',
      'problemReported',
    ]);
    expect(flagsOf({ late: false, releasePending: false, problemReported: false })).toEqual([]);
  });

  it('R4, R18: mostra o @ de quem tem nome de usuário e o nome de quem não tem', () => {
    expect(personHandleOf({ name: 'Gabriel Souza', username: 'gabriel12' })).toBe('@gabriel12');
    expect(personHandleOf({ name: 'Gabriel Souza', username: null })).toBe('Gabriel Souza');
    expect(soldByOf({ id: 's1', name: 'Slab Vault', username: 'slabvault_br' })).toBe(
      'vendido por @slabvault_br',
    );
  });

  it('CA3, R18: escreve o papel, o @ e, do vendedor, a conta Stripe pronta', () => {
    expect(buyerLineOf(deliveredOrder.buyer)).toBe('Comprador • @gabriel12');
    expect(sellerLineOf(deliveredOrder.seller)).toBe(
      'Vendedor • @slabvault_br • conta Stripe pronta',
    );
    expect(
      sellerLineOf({ ...deliveredOrder.seller, username: null, stripeAccountReady: false }),
    ).toBe('Vendedor');
  });

  it('R18: junta categoria, álbum e condição, pulando o que a carta avulsa não tem', () => {
    expect(cardLineOf(deliveredOrder.card)).toBe('Pokémon TCG • Espada & Escudo • Near Mint');
    expect(cardLineOf({ ...deliveredOrder.card, album: null })).toBe('Pokémon TCG • Near Mint');
  });

  it('R7: encurta o id da Stripe no meio, como no frame, e deixa o curto inteiro', () => {
    expect(shortStripeIdOf('ch_3QK2Lm9xYz8fA')).toBe('ch_3QK2…8fA');
    expect(shortStripeIdOf('ch_123')).toBe('ch_123');
  });

  it('CA26: troca a mensagem da conta não pronta pelo texto do admin e mostra as outras como vieram', () => {
    const notReady = new ApiError({
      status: 422,
      code: 'STRIPE_ACCOUNT_NOT_READY',
      message: 'O vendedor ainda não pode receber.',
    });
    const stripeDown = new ApiError({
      status: 502,
      code: 'PAYMENT_PROVIDER_ERROR',
      message: 'A Stripe não respondeu.',
    });

    expect(actionErrorMessageOf(notReady)).toBe('A conta Stripe do vendedor não está pronta');
    expect(actionErrorMessageOf(stripeDown)).toBe('A Stripe não respondeu.');
    expect(actionErrorMessageOf(null)).toBeUndefined();
  });
});
