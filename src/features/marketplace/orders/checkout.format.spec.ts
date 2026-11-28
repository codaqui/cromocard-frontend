import { describe, expect, it } from 'vitest';

import {
  addressLineOf,
  deliveryTextOf,
  formatMoney,
  locationOf,
  maskCpfInput,
  orderCodeOf,
  shippingNameOf,
  totalOf,
} from './checkout.format';

const sedex = {
  serviceId: '2',
  carrier: 'Correios' as const,
  service: 'SEDEX',
  price: '38.40',
  deliveryDays: 2,
};

describe('checkout.format', () => {
  it('CA1: soma carta e frete em centavos e formata em reais com centavos', () => {
    expect(totalOf('1750.00', '38.40')).toBe('1788.40');
    expect(totalOf('0.10', '0.20')).toBe('0.30');
    expect(totalOf('1750.00', null)).toBe('1750.00');
    expect(formatMoney('1788.40')).toBe('R$ 1.788,40');
  });

  it('R14: número do pedido com 5 dígitos', () => {
    expect([orderCodeOf(1), orderCodeOf(88213)]).toEqual(['#PED-00001', '#PED-88213']);
  });

  it('CA1: nome e prazo do frete como no Figma', () => {
    expect(shippingNameOf(sedex)).toBe('Correios SEDEX');
    expect(deliveryTextOf(sedex)).toBe('Entrega em até 2 dias úteis');
    expect(deliveryTextOf({ ...sedex, deliveryDays: 1 })).toBe('Entrega em até 1 dia útil');
  });

  it('R6: endereço numa linha, com o complemento quando houver', () => {
    const address = {
      id: 'a',
      label: 'Apartamento Bela Vista',
      zipCode: '01310-200',
      street: 'Av. Paulista',
      number: '1800',
      complement: 'Apto 142',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
      isPrimary: true,
    };

    expect(addressLineOf(address)).toBe(
      'Av. Paulista, 1800 - Apto 142 - Bela Vista, São Paulo - SP • CEP 01310-200',
    );
    expect(addressLineOf({ ...address, complement: null })).toBe(
      'Av. Paulista, 1800 - Bela Vista, São Paulo - SP • CEP 01310-200',
    );
  });

  it('R25: cidade e UF do vendedor, ou nada', () => {
    expect([locationOf({ city: 'São Paulo', state: 'SP' }), locationOf(null)]).toEqual([
      'São Paulo - SP',
      null,
    ]);
  });

  it('R7: máscara do CPF enquanto digita', () => {
    expect(['529', '5299', '5299822', '52998224725', '529982247251'].map(maskCpfInput)).toEqual([
      '529',
      '529.9',
      '529.982.2',
      '529.982.247-25',
      '529.982.247-25',
    ]);
  });
});
