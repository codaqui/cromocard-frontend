import { useState } from 'react';

import { addressListTexts as texts } from '../profile.labels';
import {
  useCreateAddress,
  useLookupZipCode,
  useMakePrimaryAddress,
  useMyAddresses,
  useRemoveAddress,
  useUpdateAddress,
} from '../profile.queries';
import { type AddressFormValues, addressInputOf } from '../profile.schemas';
import type { AddressChanges, UserAddress } from '../users.types';

export type Notify = (message: string) => void;

interface Editing {
  address: UserAddress | null;
}

function changesOf(values: AddressFormValues, address: UserAddress): AddressChanges {
  const { isPrimary, ...input } = addressInputOf(values);
  return isPrimary && !address.isPrimary ? { ...input, isPrimary: true } : input;
}

function useAddressEditor(notify: Notify) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const create = useCreateAddress();
  const update = useUpdateAddress();
  const close = () => setEditing(null);
  const onSuccess = () => {
    close();
    notify(texts.saved);
  };
  const open = (address: UserAddress | null) => {
    create.reset();
    update.reset();
    setEditing({ address });
  };
  const save = (values: AddressFormValues) => {
    const address = editing?.address;
    if (!address) return create.mutate(addressInputOf(values), { onSuccess });
    return update.mutate({ id: address.id, changes: changesOf(values, address) }, { onSuccess });
  };
  const isSaving = create.isPending || update.isPending;
  return { editing, open, close, save, isSaving, apiError: create.error ?? update.error };
}

function useAddressRemoval(notify: Notify, afterRemove: () => void) {
  const [removing, setRemoving] = useState<UserAddress | null>(null);
  const remove = useRemoveAddress();
  const ask = (address: UserAddress) => {
    remove.reset();
    setRemoving(address);
  };
  const onSuccess = () => {
    setRemoving(null);
    afterRemove();
    notify(texts.removed);
  };
  const confirm = () => removing && remove.mutate(removing.id, { onSuccess });
  const close = () => setRemoving(null);
  return { removing, ask, close, confirm, isRemoving: remove.isPending, error: remove.error };
}

function usePrimaryAddress(notify: Notify) {
  const makePrimary = useMakePrimaryAddress();
  return {
    isBusy: makePrimary.isPending,
    makePrimary: (address: UserAddress) =>
      makePrimary.mutate(address.id, { onSuccess: () => notify(texts.madePrimary) }),
  };
}

export function useProfileAddresses(notify: Notify) {
  const editor = useAddressEditor(notify);
  return {
    query: useMyAddresses(),
    editor,
    removal: useAddressRemoval(notify, editor.close),
    primary: usePrimaryAddress(notify),
    lookupZipCode: useLookupZipCode().mutateAsync,
  };
}
