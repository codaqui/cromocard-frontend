import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  type AlbumRequestFormValues,
  albumRequestSchema,
  emptyAlbumRequest,
} from '../album-request.schemas';
import type { AlbumRequestData, NamedOption } from '../customer-requests.types';

export interface AlbumRequestFormOptions {
  /** Recebe o que vai para a API e o que o cliente preencheu, para montar a confirmação. */
  onSubmit: (data: AlbumRequestData, values: AlbumRequestFormValues) => void;
}

/** O formulário "Solicitar álbum" (CCD010, R3, R4): React Hook Form + Zod, franquia e capa. */
export function useAlbumRequestForm({ onSubmit }: AlbumRequestFormOptions) {
  const form = useForm<AlbumRequestFormValues, unknown, AlbumRequestData>({
    resolver: zodResolver(albumRequestSchema),
    defaultValues: emptyAlbumRequest,
  });
  const values: AlbumRequestFormValues = {
    ...emptyAlbumRequest,
    ...useWatch({ control: form.control }),
  };
  const validateAfterSubmit = () => ({ shouldValidate: form.formState.isSubmitted });

  return {
    values,
    register: form.register,
    errors: form.formState.errors,
    chooseFranchise: (franchise: NamedOption) =>
      form.setValue('categoryId', franchise.id, validateAfterSubmit()),
    setCover: (url: string) => form.setValue('coverUrl', url, validateAfterSubmit()),
    reset: () => form.reset(emptyAlbumRequest),
    submit: (event: FormEvent) =>
      void form.handleSubmit((data) => onSubmit(data, form.getValues()))(event),
  };
}

export type AlbumRequestForm = ReturnType<typeof useAlbumRequestForm>;
