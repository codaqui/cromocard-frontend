import { describe, expect, it } from 'vitest';

import {
  addressFormSchema,
  addressFormValuesOf,
  addressInputOf,
  emptyAddressForm,
  profileFormSchema,
  profileFormValuesOf,
  requiredUsernameError,
  updateMeInputOf,
} from './profile.schemas';
import type { MyProfile } from './users.types';

const me: MyProfile = {
  id: 'ana',
  name: 'Ana Colecionadora',
  email: 'ana@cromocard.dev',
  role: 'CUSTOMER',
  status: 'ACTIVE',
  emailVerified: true,
  createdAt: '2026-01-10T12:00:00.000Z',
  username: 'ana.tcg',
  phone: '11912345678',
  profile: { bio: 'Bio', avatarUrl: null },
};

const profileErrors = (values: object) => {
  const result = profileFormSchema.safeParse({ ...profileFormValuesOf(me), ...values });
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('profileFormSchema', () => {
  it('CA2: nome vazio é recusado', () => {
    expect(profileErrors({ name: '  ' })).toEqual(['name']);
  });

  it('CA20: o @ segue a regra do cadastro', () => {
    expect(profileErrors({ username: 'Ana Colecionadora!' })).toEqual(['username']);
    expect(profileErrors({ username: 'ANA.TCG' })).toEqual([]);
  });

  it('aceita a bio com 300 caracteres e recusa com 301', () => {
    expect(profileErrors({ bio: 'a'.repeat(300) })).toEqual([]);
    expect(profileErrors({ bio: 'a'.repeat(301) })).toEqual(['bio']);
  });

  it('recusa o celular sem DDD e aceita o celular vazio', () => {
    expect(profileErrors({ phone: '91234-5678' })).toEqual(['phone']);
    expect(profileErrors({ phone: '' })).toEqual([]);
  });
});

describe('dados do perfil', () => {
  it('monta o formulário a partir do perfil sem @ nem bio', () => {
    const empty = { ...me, username: null, phone: null, profile: { bio: null, avatarUrl: null } };

    expect(profileFormValuesOf(empty)).toEqual({ name: me.name, username: '', phone: '', bio: '' });
  });

  it('envia o celular normalizado, a bio vazia como nula e omite o @ vazio', () => {
    const values = { name: 'Ana', username: '', phone: '11912345678', bio: '' };

    expect(updateMeInputOf(values)).toEqual({ name: 'Ana', phone: '11912345678', bio: null });
    expect(updateMeInputOf({ ...values, username: 'ana', phone: '' })).toMatchObject({
      username: 'ana',
      phone: null,
    });
  });

  it('mostra o celular como no Figma e envia só os dígitos', () => {
    const values = profileFormValuesOf(me);

    expect(values.phone).toBe('+55 (11) 91234-5678');
    expect(profileFormSchema.safeParse(values).success).toBe(true);
    expect(updateMeInputOf(values).phone).toBe('11912345678');
  });

  it('CA25: quem já tem @ não pode deixá-lo em branco; quem não tem, pode', () => {
    const values = { ...profileFormValuesOf(me), username: '' };

    expect(requiredUsernameError(values, me)).toBe('informe o nome de usuário');
    expect(requiredUsernameError(values, { ...me, username: null })).toBeNull();
  });
});

describe('addressFormSchema', () => {
  const valid = {
    ...emptyAddressForm,
    zipCode: '01310-100',
    street: 'Avenida Paulista',
    number: '1000',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    label: 'Casa',
  };

  it('CA7: o endereço sem número é recusado', () => {
    const result = addressFormSchema.safeParse({ ...valid, number: '' });

    expect(result.success).toBe(false);
  });

  it('complemento vazio vira nulo, e o endereço volta ao formulário com o complemento vazio', () => {
    const input = addressInputOf(addressFormSchema.parse(valid));

    expect(input.complement).toBeNull();
    expect(addressFormValuesOf({ ...input, id: 'casa', isPrimary: true })).toMatchObject({
      complement: '',
      isPrimary: true,
    });
  });
});
