import { isValidCpf } from '@/lib/cpf';
import { z } from '@/lib/zod';

const ZIP_CODE = /^\d{5}-?\d{3}$/;
const STATE = /^[A-Za-z]{2}$/;

const required = (max: number) => z.string().trim().min(1, 'Campo obrigatório.').max(max);

export const addressFormSchema = z.object({
  label: required(60),
  zipCode: z.string().trim().regex(ZIP_CODE, 'CEP inválido.'),
  street: required(160),
  number: required(15),
  complement: z.string().trim().max(60),
  neighborhood: required(90),
  city: required(90),
  state: z.string().trim().regex(STATE, 'UF inválida.'),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;

export const emptyAddressForm: AddressFormValues = {
  label: '',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
};

export function cpfErrorOf(cpf: string): string | null {
  if (!cpf.trim()) return 'Informe o CPF.';
  return isValidCpf(cpf) ? null : 'CPF inválido.';
}
