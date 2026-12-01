import { zodResolver } from '@hookform/resolvers/zod';
import { type FormEvent, useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { useApiFieldErrors } from '@/hooks/useApiFieldErrors';
import type { ApiError } from '@/lib/api-error';

import {
  type UpdateListingFormValues,
  type UpdateListingInput,
  updateListingSchema,
} from '../listings.schemas';
import type { SellerListingDetail } from '../listings.types';

const editFormFields = [
  'conditionId',
  'price',
  'availableQuantity',
  'description',
  'photoUrls',
] as const;

const typedPrice = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 });

export function editFormValuesOf(listing: SellerListingDetail): UpdateListingFormValues {
  return {
    conditionId: listing.condition?.id ?? '',
    price: typedPrice.format(Number(listing.price)),
    availableQuantity: String(listing.availableQuantity),
    description: listing.description ?? '',
    photoUrls: listing.photos.map(({ url }) => url),
  };
}

interface EditListingFormOptions {
  listing: SellerListingDetail;
  focusQuantity: boolean;
  apiError: ApiError | null;
  onSubmit: (input: UpdateListingInput) => void;
}

export function useEditListingForm({
  listing,
  focusQuantity,
  apiError,
  onSubmit,
}: EditListingFormOptions) {
  const form = useForm<UpdateListingFormValues, unknown, UpdateListingInput>({
    resolver: zodResolver(updateListingSchema),
    defaultValues: editFormValuesOf(listing),
  });
  const formError = useApiFieldErrors(apiError, editFormFields, form.setError);
  const { setFocus } = form;

  useEffect(() => {
    if (focusQuantity) setFocus('availableQuantity');
  }, [focusQuantity, setFocus]);

  return {
    control: form.control,
    register: form.register,
    currentPhotos: () => form.getValues('photoUrls'),
    keptPhotos: listing.photos.map(({ url }) => url),
    errors: form.formState.errors,
    formError,
    submit: (event: FormEvent) => void form.handleSubmit(onSubmit)(event),
  };
}

export type EditListingForm = ReturnType<typeof useEditListingForm>;
