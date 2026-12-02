import { zodResolver } from '@hookform/resolvers/zod';
import type { ChangeEvent, FormEvent } from 'react';
import { type UseFormReturn, useForm, useWatch } from 'react-hook-form';

import {
  type CardRequestFormValues,
  cardRequestSchema,
  emptyCardRequest,
} from '../card-request.schemas';
import type { CardRequestData, CardRequestOptions, NamedOption } from '../customer-requests.types';

type CardRequestFormApi = UseFormReturn<CardRequestFormValues, unknown, CardRequestData>;
type PhotoField = 'frontImageUrl' | 'backImageUrl';

const franchiseOfAlbum = (options: CardRequestOptions, albumId: string) =>
  options.albums.find(({ id }) => id === albumId)?.franchise ?? null;

/** O álbum com franquia preenche e trava a franquia da carta (CCD023, R12; ADR-064). */
function useAlbumFranchise(form: CardRequestFormApi, options: CardRequestOptions) {
  const values: CardRequestFormValues = {
    ...emptyCardRequest,
    ...useWatch({ control: form.control }),
  };
  const lockedFranchise = franchiseOfAlbum(options, values.albumId);
  const validateAfterSubmit = () => ({ shouldValidate: form.formState.isSubmitted });

  const registerAlbum = () =>
    form.register('albumId', {
      onChange: (event: ChangeEvent<HTMLSelectElement>) => {
        const franchise = franchiseOfAlbum(options, event.target.value);
        if (franchise) form.setValue('categoryId', franchise.id, validateAfterSubmit());
      },
    });

  return { values, lockedFranchise, registerAlbum, validateAfterSubmit };
}

export interface CardRequestFormOptions {
  options: CardRequestOptions;
  /** Recebe o que vai para a API e o que o cliente preencheu, para montar a confirmação. */
  onSubmit: (data: CardRequestData, values: CardRequestFormValues) => void;
}

export function useCardRequestForm({ options, onSubmit }: CardRequestFormOptions) {
  const form = useForm<CardRequestFormValues, unknown, CardRequestData>({
    resolver: zodResolver(cardRequestSchema),
    defaultValues: emptyCardRequest,
  });
  const { values, lockedFranchise, registerAlbum, validateAfterSubmit } = useAlbumFranchise(
    form,
    options,
  );

  return {
    values,
    register: form.register,
    registerAlbum,
    errors: form.formState.errors,
    lockedFranchise,
    chooseFranchise: (franchise: NamedOption) =>
      form.setValue('categoryId', franchise.id, validateAfterSubmit()),
    setPhoto: (field: PhotoField, url: string) => form.setValue(field, url, validateAfterSubmit()),
    reset: () => form.reset(emptyCardRequest),
    submit: (event: FormEvent) =>
      void form.handleSubmit((data) => onSubmit(data, form.getValues()))(event),
  };
}

export type CardRequestForm = ReturnType<typeof useCardRequestForm>;
