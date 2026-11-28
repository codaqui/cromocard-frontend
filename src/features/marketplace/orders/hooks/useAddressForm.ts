import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm } from 'react-hook-form';

import { type AddressFormValues, addressFormSchema, emptyAddressForm } from '../checkout.schemas';
import type { NewAddress } from '../checkout.types';

function toNewAddress({ complement, ...address }: AddressFormValues): NewAddress {
  return complement ? { ...address, complement } : address;
}

export function useAddressForm(onSubmit: (address: NewAddress) => void) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(addressFormSchema),
    defaultValues: emptyAddressForm,
  });

  const submit = (event: FormEvent) =>
    void handleSubmit((values) => onSubmit(toNewAddress(values)))(event);

  return { register, errors: formState.errors, submit };
}
