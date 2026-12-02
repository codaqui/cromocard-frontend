import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm } from 'react-hook-form';

import { useApiFieldErrors } from '@/hooks/useApiFieldErrors';
import type { ApiError } from '@/lib/api-error';

import {
  type SellerProfileFormOutput,
  type SellerProfileFormValues,
  sellerProfileSchema,
} from '../seller-profile.schemas';
import type { SellerProfile, UpdateSellerProfileInput } from '../seller-profile.types';

const formFields = ['storeName', 'bio', 'avatarUrl'] as const;

export const formValuesOf = (profile: SellerProfile): SellerProfileFormValues => ({
  storeName: profile.storeName,
  bio: profile.bio ?? '',
  avatarUrl: profile.avatarUrl,
});

export function updateInputOf(
  { storeName, ...rest }: SellerProfileFormOutput,
  canEditName: boolean,
): UpdateSellerProfileInput {
  return canEditName ? { storeName, ...rest } : rest;
}

interface SellerProfileFormOptions {
  profile: SellerProfile;
  apiError: ApiError | null;
  onSubmit: (input: UpdateSellerProfileInput) => void;
}

export function useSellerProfileForm({ profile, apiError, onSubmit }: SellerProfileFormOptions) {
  const form = useForm<SellerProfileFormValues, unknown, SellerProfileFormOutput>({
    resolver: zodResolver(sellerProfileSchema),
    defaultValues: formValuesOf(profile),
  });
  const formError = useApiFieldErrors(apiError, formFields, form.setError);
  const submitOutput = (output: SellerProfileFormOutput) =>
    onSubmit(updateInputOf(output, profile.storeNameEditable));

  return {
    control: form.control,
    register: form.register,
    errors: form.formState.errors,
    formError,
    submit: (event: FormEvent) => void form.handleSubmit(submitOutput)(event),
  };
}

export type SellerProfileForm = ReturnType<typeof useSellerProfileForm>;
