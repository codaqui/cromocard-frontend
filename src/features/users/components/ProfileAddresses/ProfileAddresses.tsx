import { type Notify, useProfileAddresses } from '../../hooks/useProfileAddresses';
import { AddressFormDialog } from '../AddressFormDialog/AddressFormDialog';
import { AddressList } from '../AddressList/AddressList';
import { RemoveAddressDialog } from '../RemoveAddressDialog/RemoveAddressDialog';

type ProfileAddressesState = ReturnType<typeof useProfileAddresses>;

function EditorDialog({ state }: { state: ProfileAddressesState }) {
  const { editor, removal } = state;
  if (!editor.editing) return null;
  const { address } = editor.editing;
  return (
    <AddressFormDialog
      address={address}
      apiError={editor.apiError}
      isSubmitting={editor.isSaving}
      lookupZipCode={state.lookupZipCode}
      onSubmit={editor.save}
      onRemove={() => address && removal.ask(address)}
      onClose={editor.close}
    />
  );
}

function RemovalDialog({ removal }: { removal: ProfileAddressesState['removal'] }) {
  if (!removal.removing) return null;
  return (
    <RemoveAddressDialog
      address={removal.removing}
      isSubmitting={removal.isRemoving}
      errorMessage={removal.error?.message}
      onConfirm={removal.confirm}
      onClose={removal.close}
    />
  );
}

export function ProfileAddresses({ notify }: { notify: Notify }) {
  const state = useProfileAddresses(notify);
  const { query } = state;
  return (
    <>
      <AddressList
        addresses={query.data}
        isLoading={query.isPending}
        isError={query.isError}
        isBusy={state.primary.isBusy}
        onAdd={() => state.editor.open(null)}
        onEdit={state.editor.open}
        onRemove={state.removal.ask}
        onMakePrimary={state.primary.makePrimary}
      />
      <EditorDialog state={state} />
      <RemovalDialog removal={state.removal} />
    </>
  );
}
