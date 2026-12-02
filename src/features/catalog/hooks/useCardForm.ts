import { zodResolver } from '@hookform/resolvers/zod';
import { type BaseSyntheticEvent, type ChangeEvent, useEffect, useRef } from 'react';
import {
  type Resolver,
  type UseFormGetValues,
  type UseFormSetError,
  type UseFormReturn,
  useForm,
  useWatch,
} from 'react-hook-form';

import { useApiFieldErrors } from '@/hooks/useApiFieldErrors';
import type { ApiError } from '@/lib/api-error';

import { formatAlbumNumber } from '../catalog.format';
import {
  type CardFormValues,
  type CardInput,
  type CardSave,
  type CardSaveIntent,
  cardDraftSchema,
  cardFormSchema,
} from '../catalog.schemas';
import type { Card } from '../catalog.types';
import type { CatalogFormOptions } from './catalogFormOptions';
import type {
  BindDraft,
  ReportDuplicateCheck,
} from '../components/CatalogFormModal/CatalogFormModal';
import { useCardDuplicateWarning } from './useCardDuplicateWarning';
import { useAlbumCategoryOf } from './useCatalogFilterOptions';
import { useReportInvalid } from './useReportInvalid';

const cardFields = [
  'name',
  'number',
  'code',
  'variants',
  'description',
  'releaseYear',
  'frontImageUrl',
  'backImageUrl',
  'albumId',
  'categoryId',
  'rarityId',
  'languageId',
] as const;

const NUMBER_TAKEN = 'CARD_NUMBER_TAKEN';

/** A API usa o mesmo código para o número de uma carta excluída, com a mensagem própria. */
export const DELETED_CARD_NUMBER_MESSAGE = 'O número pertence a uma carta excluída deste álbum';

function cardFormDefaults(card?: Card): CardFormValues {
  return {
    name: card?.name ?? '',
    number: card?.number ?? '',
    code: card?.code ?? '',
    variants: card?.variants ?? '',
    description: card?.description ?? '',
    releaseYear: card?.releaseYear ? String(card.releaseYear) : '',
    frontImageUrl: card?.frontImageUrl ?? '',
    backImageUrl: card?.backImageUrl ?? '',
    albumId: card?.albumId ?? '',
    categoryId: card?.categoryId ?? '',
    rarityId: card?.rarityId ?? '',
    languageId: card?.languageId ?? '',
  };
}

export function duplicateOf(source: Card): Card {
  return { ...source, number: null, code: null, frontImageUrl: null, backImageUrl: null };
}

export function numberTakenMessage(apiError: ApiError, number: string): string {
  if (apiError.message === DELETED_CARD_NUMBER_MESSAGE) return apiError.message;
  return `A numeração ${formatAlbumNumber(number.trim())} já existe neste álbum.`;
}

/** O 409 de número repetido aparece no campo Numeração, como no frame 832-7170. */
function useNumberTakenError(
  apiError: ApiError | null,
  setError: UseFormSetError<CardFormValues>,
  getValues: UseFormGetValues<CardFormValues>,
) {
  useEffect(() => {
    if (apiError?.code !== NUMBER_TAKEN) return;
    setError('number', { message: numberTakenMessage(apiError, getValues('number')) });
  }, [apiError, setError, getValues]);

  return apiError?.code === NUMBER_TAKEN;
}

/** Escolher o álbum preenche a franquia dele, que a carta precisa ter (L11). */
function useAlbumField(
  {
    register,
    setValue,
    control,
  }: Pick<UseFormReturn<CardFormValues, unknown, CardInput>, 'register' | 'setValue' | 'control'>,
  card?: Card,
) {
  const categoryOfAlbum = useAlbumCategoryOf(card);
  const fillAlbumCategory = (event: ChangeEvent<HTMLSelectElement>) => {
    const categoryId = categoryOfAlbum(event.target.value);
    if (categoryId) setValue('categoryId', categoryId, { shouldValidate: true });
  };
  const albumField = register('albumId', { onChange: fillAlbumCategory });
  const albumId = useWatch({ control, name: 'albumId' });
  return { albumField, albumId };
}

const resolverByIntent: Record<CardSaveIntent, Resolver<CardFormValues, unknown, CardInput>> = {
  ACTIVE: zodResolver(cardFormSchema),
  DRAFT: zodResolver(cardDraftSchema),
};

interface IntentFormOptions {
  card?: Card;
  onSubmit: (save: CardSave) => void;
  onDraftBind?: BindDraft;
}

function useIntentForm({ card, onSubmit, onDraftBind }: IntentFormOptions) {
  const intentRef = useRef<CardSaveIntent>('ACTIVE');
  const form = useForm<CardFormValues, unknown, CardInput>({
    resolver: (...args) => resolverByIntent[intentRef.current](...args),
    defaultValues: cardFormDefaults(card),
  });
  const submitAs = (intent: CardSaveIntent, event?: BaseSyntheticEvent) => {
    intentRef.current = intent;
    const save = (input: CardInput) => onSubmit({ input, intent });
    void form
      .handleSubmit(save)(event)
      .finally(() => {
        intentRef.current = 'ACTIVE';
      });
  };
  useEffect(() => {
    onDraftBind?.(() => submitAs('DRAFT'));
  });
  return { form, submit: (event: BaseSyntheticEvent) => submitAs('ACTIVE', event) };
}

export interface CardFormOptions extends CatalogFormOptions<Card, CardSave> {
  editingCardId?: string;
  onCheckChange?: ReportDuplicateCheck;
  onDraftBind?: BindDraft;
}

export function useCardForm({
  item: card,
  onSubmit,
  onDraftBind,
  apiError,
  onInvalidChange,
  ...duplicateOptions
}: CardFormOptions) {
  const { form, submit } = useIntentForm({ card, onSubmit, onDraftBind });
  const { register, control, setError, getValues, setValue, formState } = form;

  const apiFormError = useApiFieldErrors(apiError, cardFields, setError);
  const isNumberTaken = useNumberTakenError(apiError, setError, getValues);
  useReportInvalid(formState.errors, onInvalidChange);
  const album = useAlbumField({ register, setValue, control }, card);
  const duplicate = useCardDuplicateWarning({ control, ...duplicateOptions });

  return {
    register,
    ...album,
    control,
    errors: formState.errors,
    formError: isNumberTaken ? undefined : apiFormError,
    duplicate,
    submit,
  };
}
