import { describe, expect, it } from 'vitest';

import { addressFormSchema, cpfErrorOf, emptyAddressForm } from './checkout.schemas';

const valid = {
  ...emptyAddressForm,
  label: 'Casa',
  zipCode: '01310-200',
  street: 'Av. Paulista',
  number: '1800',
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
};

describe('cpfErrorOf', () => {
  it('CA5: pede o CPF quando o campo está vazio', () => {
    expect(cpfErrorOf('  ')).toBe('Informe o CPF.');
  });

  it('CA27: recusa CPF com dígitos verificadores errados', () => {
    expect(cpfErrorOf('529.982.247-26')).toBe('CPF inválido.');
  });

  it('CA5: aceita CPF válido, com ou sem máscara', () => {
    expect([cpfErrorOf('529.982.247-25'), cpfErrorOf('52998224725')]).toEqual([null, null]);
  });
});

describe('addressFormSchema', () => {
  it('CA25: aceita o endereço completo, com o complemento vazio', () => {
    expect(addressFormSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    { change: { zipCode: '0131020' }, issue: ['zipCode', 'CEP inválido.'] },
    { change: { street: ' ' }, issue: ['street', 'Campo obrigatório.'] },
    { change: { state: 'SPP' }, issue: ['state', 'UF inválida.'] },
  ])('CA25: recusa $issue.0 inválido', ({ change, issue }) => {
    const result = addressFormSchema.safeParse({ ...valid, ...change });

    expect(result.error?.issues.map(({ path, message }) => [path[0], message])).toEqual([issue]);
  });
});
