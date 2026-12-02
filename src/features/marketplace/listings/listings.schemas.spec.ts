import { describe, expect, it } from 'vitest';

import {
  createListingSchema,
  emptyListingForm,
  INVALID_PRICE_MESSAGE,
  REQUIRED_FIELD_MESSAGE,
  updateListingSchema,
} from './listings.schemas';

const CARD_ID = '0190a000-0000-7000-8000-000000000001';
const MINT_ID = '0190a000-0000-7025-8855-82876fd0f8bf';

const validForm = () => ({
  ...emptyListingForm(CARD_ID),
  conditionId: MINT_ID,
  price: '1.850,00',
  description: '  Carta perfeita sem marcas  ',
});

function errorsOf(values: object) {
  const result = createListingSchema.safeParse(values);
  return result.success ? {} : result.error.flatten().fieldErrors;
}

describe('createListingSchema', () => {
  it('CA1: converte o formulário no corpo da API', () => {
    expect(createListingSchema.parse(validForm())).toEqual({
      cardId: CARD_ID,
      conditionId: MINT_ID,
      price: '1850.00',
      availableQuantity: 1,
      description: 'Carta perfeita sem marcas',
      photoUrls: [],
    });
  });

  it('CA4: recusa preço 0 e -10 com a mensagem do caso de uso', () => {
    expect(errorsOf({ ...validForm(), price: '0' }).price).toEqual([INVALID_PRICE_MESSAGE]);
    expect(errorsOf({ ...validForm(), price: '-10' }).price).toEqual([INVALID_PRICE_MESSAGE]);
  });

  it('CA13: exige a condição e a quantidade de 1 a 99', () => {
    const message = 'Informe uma quantidade de 1 a 99';

    expect(errorsOf({ ...validForm(), conditionId: '' }).conditionId).toEqual([
      'Escolha a condição da carta',
    ]);
    expect(errorsOf({ ...validForm(), availableQuantity: '0' }).availableQuantity).toEqual([
      message,
    ]);
    expect(errorsOf({ ...validForm(), availableQuantity: '100' }).availableQuantity).toEqual([
      message,
    ]);
    expect(errorsOf({ ...validForm(), availableQuantity: '1,5' }).availableQuantity).toEqual([
      message,
    ]);
  });

  it('R3: exige a carta, aceita descrição vazia e limita a 2000 caracteres e 4 fotos', () => {
    expect(errorsOf({ ...validForm(), cardId: '' }).cardId).toEqual([
      'Escolha a carta no catálogo',
    ]);
    expect(
      createListingSchema.parse({ ...validForm(), description: '  ' }).description,
    ).toBeUndefined();
    expect(errorsOf({ ...validForm(), description: 'a'.repeat(2001) }).description).toHaveLength(1);
    expect(
      errorsOf({ ...validForm(), photoUrls: ['a', 'b', 'c', 'd', 'e'] }).photoUrls,
    ).toHaveLength(1);
  });
});

describe('updateListingSchema', () => {
  const values = {
    conditionId: 'condition-1',
    price: '1.790,00',
    availableQuantity: '3',
    description: '',
    photoUrls: [],
  };
  const messageOf = (overrides: object) =>
    updateListingSchema.safeParse({ ...values, ...overrides }).error?.issues[0]?.message;

  it('R5, R4: aceita a edição sem a carta, converte preço e quantidade e mantém a descrição vazia', () => {
    expect(updateListingSchema.parse(values)).toEqual({
      conditionId: 'condition-1',
      price: '1790.00',
      availableQuantity: 3,
      description: '',
      photoUrls: [],
    });
  });

  it('R4: a descrição apagada vai vazia, para a API limpar o texto', () => {
    expect(updateListingSchema.parse({ ...values, description: '  ' }).description).toBe('');
  });

  it('CA3: campo vazio pede "Preencha este campo"', () => {
    expect(messageOf({ price: '' })).toBe(REQUIRED_FIELD_MESSAGE);
    expect(messageOf({ availableQuantity: ' ' })).toBe(REQUIRED_FIELD_MESSAGE);
    expect(messageOf({ conditionId: '' })).toBe(REQUIRED_FIELD_MESSAGE);
  });

  it('CA3: preço zero mostra a mensagem de valor inválido', () => {
    expect(messageOf({ price: '0' })).toBe(INVALID_PRICE_MESSAGE);
  });
});
