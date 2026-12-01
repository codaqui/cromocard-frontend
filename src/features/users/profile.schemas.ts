import { isValidPhone, normalizePhone } from '@/lib/phone';
import { z } from '@/lib/zod';
import { formatPhone } from '@/utils/formatPhone';

import { BIO_MAX_LENGTH } from './profile.labels';
import type { AddressInput, MyProfile, UpdateMeInput, UserAddress } from './users.types';

const USERNAME = /^[a-z0-9._]{3,30}$/;
const ZIP_CODE = /^\d{5}-?\d{3}$/;
const STATE = /^[A-Z]{2}$/;
const COUNTRY_CODE = /^\s*\+55\s*/;

const withoutCountryCode = (phone: string) => phone.replace(COUNTRY_CODE, '');

const required = (max: number, message: string) =>
  z
    .string()
    .trim()
    .min(1, { error: message })
    .max(max, { error: `use até ${max} caracteres` });

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'informe o nome' })
    .max(120, { error: 'use até 120 caracteres' }),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .refine((value) => value === '' || USERNAME.test(value), {
      error: 'use de 3 a 30 letras minúsculas, números, ponto ou _',
    }),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isValidPhone(withoutCountryCode(value)), {
      error: 'informe o DDD',
    }),
  bio: z
    .string()
    .trim()
    .max(BIO_MAX_LENGTH, { error: `use até ${BIO_MAX_LENGTH} caracteres` }),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export function profileFormValuesOf(me: MyProfile): ProfileFormValues {
  return {
    name: me.name,
    username: me.username ?? '',
    phone: me.phone ? formatPhone(me.phone) : '',
    bio: me.profile.bio ?? '',
  };
}

export function updateMeInputOf({ name, username, phone, bio }: ProfileFormValues): UpdateMeInput {
  return {
    name,
    ...(username ? { username } : {}),
    phone: phone ? normalizePhone(withoutCountryCode(phone)) : null,
    bio: bio || null,
  };
}

export function requiredUsernameError(values: ProfileFormValues, me: MyProfile): string | null {
  return me.username && !values.username ? 'informe o nome de usuário' : null;
}

export const addressFormSchema = z.object({
  zipCode: z.string().trim().regex(ZIP_CODE, { error: 'CEP inválido' }),
  street: required(160, 'Informe o logradouro'),
  number: required(15, 'Informe o número'),
  complement: z.string().trim().max(60, { error: 'use até 60 caracteres' }),
  neighborhood: required(90, 'Informe o bairro'),
  city: required(90, 'Informe a cidade'),
  state: z.string().trim().regex(STATE, { error: 'Selecione a UF' }),
  label: required(60, 'Informe a identificação'),
  isPrimary: z.boolean(),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;

export const emptyAddressForm: AddressFormValues = {
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  label: '',
  isPrimary: false,
};

export function addressFormValuesOf({ id: _id, complement, ...address }: UserAddress) {
  return { ...address, complement: complement ?? '' } satisfies AddressFormValues;
}

export function addressInputOf({ complement, ...values }: AddressFormValues): AddressInput {
  return { ...values, complement: complement || null };
}
