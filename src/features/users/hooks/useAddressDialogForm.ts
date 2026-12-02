import { zodResolver } from '@hookform/resolvers/zod';
import { type FormEvent, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';

import { useApiFieldErrors } from '@/hooks/useApiFieldErrors';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';

import { zipCodeDigitsOf } from '../profile.format';
import { addressFormTexts as texts } from '../profile.labels';
import {
  type AddressFormValues,
  addressFormSchema,
  addressFormValuesOf,
  emptyAddressForm,
} from '../profile.schemas';
import type { UserAddress, ZipCodeLookup } from '../users.types';

const ADDRESS_FIELDS = [
  'label',
  'zipCode',
  'street',
  'number',
  'complement',
  'neighborhood',
  'city',
  'state',
] as const;

export interface AddressDialogFormOptions {
  address: UserAddress | null;
  apiError: ApiError | null;
  onSubmit: (values: AddressFormValues) => void;
  lookupZipCode: (zipCode: string) => Promise<ZipCodeLookup>;
}

function zipCodeFailureNotice(error: unknown): string {
  const notFound = error instanceof ApiError && error.status === HTTP_NOT_FOUND;
  return notFound ? texts.zipCodeNotFound : texts.zipCodeUnavailable;
}

function fillFromZipCode(form: UseFormReturn<AddressFormValues>, found: ZipCodeLookup) {
  const options = { shouldValidate: true };
  form.setValue('zipCode', found.zipCode, options);
  form.setValue('street', found.street, options);
  form.setValue('neighborhood', found.neighborhood, options);
  form.setValue('city', found.city, options);
  form.setValue('state', found.state, options);
}

function useZipCodeSearch(
  form: UseFormReturn<AddressFormValues>,
  lookupZipCode: AddressDialogFormOptions['lookupZipCode'],
) {
  const [notice, setNotice] = useState<string | null>(null);
  const [isSearching, setSearching] = useState(false);

  const search = async () => {
    const digits = zipCodeDigitsOf(form.getValues('zipCode'));
    if (digits.length !== 8) return setNotice(texts.zipCodeInvalid);
    setSearching(true);
    setNotice(null);
    await lookupZipCode(digits)
      .then((found) => fillFromZipCode(form, found))
      .catch((error: unknown) => setNotice(zipCodeFailureNotice(error)))
      .finally(() => setSearching(false));
  };

  return { notice, isSearching, search: () => void search() };
}

export function useAddressDialogForm(options: AddressDialogFormOptions) {
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: options.address ? addressFormValuesOf(options.address) : emptyAddressForm,
  });
  const formError = useApiFieldErrors(options.apiError, ADDRESS_FIELDS, form.setError);
  const zipCode = useZipCodeSearch(form, options.lookupZipCode);

  return {
    register: form.register,
    errors: form.formState.errors,
    formError,
    zipCode,
    submit: (event: FormEvent) => void form.handleSubmit(options.onSubmit)(event),
  };
}
