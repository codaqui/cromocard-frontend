import { describe, expect, it } from 'vitest';

import { addressLinesOf, memberSinceYearOf, profileInitialsOf } from './profile.format';

describe('profile.format', () => {
  it('usa a primeira e a última inicial do nome', () => {
    expect(profileInitialsOf('Gabriel Nascimento')).toBe('GN');
    expect(profileInitialsOf('  ana maria da silva ')).toBe('AS');
    expect(profileInitialsOf('Bruno')).toBe('B');
    expect(profileInitialsOf('   ')).toBe('');
  });

  it('mostra o ano de criação da conta', () => {
    expect(memberSinceYearOf('2026-01-10T12:00:00.000Z')).toBe(2026);
  });

  it('monta as linhas do endereço, com o complemento só quando existe', () => {
    const address = {
      id: 'casa',
      label: 'Casa',
      zipCode: '01310-200',
      street: 'Av. Paulista',
      number: '1800',
      complement: 'Apto 142',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
      isPrimary: true,
    };

    expect(addressLinesOf(address)).toEqual([
      'Av. Paulista, 1800 - Apto 142',
      'Bela Vista, São Paulo - SP',
    ]);
    expect(addressLinesOf({ ...address, complement: null })[0]).toBe('Av. Paulista, 1800');
  });
});
