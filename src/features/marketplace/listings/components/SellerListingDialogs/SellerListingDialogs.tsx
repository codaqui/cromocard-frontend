import { Toast } from '@/components/Toast/Toast';

import type {
  SellerListingActionsState,
  SellerListingDialog,
} from '../../hooks/useSellerListingActions';
import { DeleteListingDialog } from '../DeleteListingDialog/DeleteListingDialog';
import { EditListingModal } from '../EditListingModal/EditListingModal';
import { PauseListingDialog } from '../PauseListingDialog/PauseListingDialog';

type DialogOf<K extends SellerListingDialog['kind']> = Extract<SellerListingDialog, { kind: K }>;

interface DialogProps<K extends SellerListingDialog['kind']> {
  dialog: DialogOf<K>;
  actions: SellerListingActionsState;
}

function EditDialog({ dialog, actions }: DialogProps<'edit'>) {
  return (
    <EditListingModal
      listingId={dialog.listing.id}
      focusQuantity={dialog.focusQuantity}
      onClose={actions.close}
      onSaved={actions.onEdited}
    />
  );
}

function DeleteDialog({ dialog, actions }: DialogProps<'delete'>) {
  return (
    <DeleteListingDialog
      listing={dialog.listing}
      isDeleting={actions.deleting.isPending}
      error={actions.deleting.error}
      onConfirm={() => actions.confirmDelete(dialog.listing)}
      onCancel={actions.close}
    />
  );
}

function PauseDialog({ dialog, actions }: DialogProps<'pause'>) {
  return (
    <PauseListingDialog
      listing={dialog.listing}
      isPausing={actions.pausing.isPending}
      error={actions.pausing.error}
      onConfirm={() => actions.confirmPause(dialog.listing)}
      onCancel={actions.close}
    />
  );
}

function OpenDialog({ actions }: { actions: SellerListingActionsState }) {
  const { dialog } = actions;
  if (dialog?.kind === 'edit') return <EditDialog dialog={dialog} actions={actions} />;
  if (dialog?.kind === 'delete') return <DeleteDialog dialog={dialog} actions={actions} />;
  if (dialog?.kind === 'pause') return <PauseDialog dialog={dialog} actions={actions} />;
  return null;
}

export function SellerListingDialogs({ actions }: { actions: SellerListingActionsState }) {
  const { notice } = actions;
  return (
    <>
      <OpenDialog actions={actions} />
      <Toast
        message={notice?.message ?? null}
        tone={notice?.tone}
        onDismiss={actions.dismissNotice}
      />
    </>
  );
}
