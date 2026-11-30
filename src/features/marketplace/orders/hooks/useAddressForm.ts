import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm } from 'react-hook-form';

import { useApiFieldErrors } from '@/hooks/useApiFieldErrors';
import type { ApiError } from '@/lib/api-error';

import { type AddressFormValues, addressFormSchema, emptyAddressForm } from '../checkout.schemas';
import type { NewAddress } from '../checkout.types';

const addressFields = [
  'label',
  'zipCode',
  'street',
  'number',
  'complement',
  'neighborhood',
  'city',
  'state',
] as const;

function toNewAddress({ complement, ...address }: AddressFormValues): NewAddress {
  return complement ? { ...address, complement } : address;
}

export function useAddressForm(onSubmit: (address: NewAddress) => void, apiError: ApiError | null) {
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(addressFormSchema),
    defaultValues: emptyAddressForm,
  });
  const formError = useApiFieldErrors(apiError, addressFields, setError);

  const submit = (event: FormEvent) =>
    void handleSubmit((values) => onSubmit(toNewAddress(values)))(event);

  return { register, errors: formState.errors, submit, formError };
}
