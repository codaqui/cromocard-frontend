import { useState } from 'react';

import type { SellerListingActionHandlers } from '../components/SellerListingActions/SellerListingActions';
import { SELLER_LISTING_NOTICES, sellerListingErrorOf } from '../listings.labels';
import { useSellerListingMutations } from '../listings.queries';
import type { SellerListing } from '../listings.types';

export type SellerListingDialog =
  | { kind: 'edit'; listing: SellerListing; focusQuantity: boolean }
  | { kind: 'delete'; listing: SellerListing }
  | { kind: 'pause'; listing: SellerListing };

export interface SellerListingNotice {
  message: string;
  tone: 'success' | 'danger';
}

type Mutations = ReturnType<typeof useSellerListingMutations>;

function useNotice() {
  const [notice, setNotice] = useState<SellerListingNotice | null>(null);
  return {
    notice,
    dismissNotice: () => setNotice(null),
    succeed: (message: string) => setNotice({ message, tone: 'success' }),
    fail: (error: Error) => setNotice({ message: sellerListingErrorOf(error), tone: 'danger' }),
  };
}

function dialogErrorOf(mutation: Mutations['remove'] | Mutations['pause']) {
  return mutation.error ? sellerListingErrorOf(mutation.error) : undefined;
}

function useDialogs(mutations: Mutations) {
  const [dialog, setDialog] = useState<SellerListingDialog | null>(null);
  const open = (next: SellerListingDialog) => {
    mutations.remove.reset();
    mutations.pause.reset();
    setDialog(next);
  };
  return { dialog, open, close: () => setDialog(null) };
}

function useHandlers(
  open: (dialog: SellerListingDialog) => void,
  reactivate: (listing: SellerListing) => void,
): SellerListingActionHandlers {
  return {
    onEdit: (listing) => open({ kind: 'edit', listing, focusQuantity: false }),
    onRestock: (listing) => open({ kind: 'edit', listing, focusQuantity: true }),
    onDelete: (listing) => open({ kind: 'delete', listing }),
    onPause: (listing) => open({ kind: 'pause', listing }),
    onReactivate: reactivate,
  };
}

function useRunners(mutations: Mutations, dialogs: ReturnType<typeof useDialogs>) {
  const { notice, dismissNotice, succeed, fail } = useNotice();
  const finish = (message: string) => () => {
    dialogs.close();
    succeed(message);
  };
  const reactivate = (listing: SellerListing) => {
    if (mutations.reactivate.isPending) return;
    mutations.reactivate.mutate(listing.id, {
      onSuccess: () => succeed(SELLER_LISTING_NOTICES.reactivated),
      onError: fail,
    });
  };
  const confirm = (kind: 'remove' | 'pause', message: string) => (listing: SellerListing) =>
    mutations[kind].mutate(listing.id, { onSuccess: finish(message) });
  return { notice, dismissNotice, finish, reactivate, confirm };
}

export function useSellerListingActions() {
  const mutations = useSellerListingMutations();
  const dialogs = useDialogs(mutations);
  const { notice, dismissNotice, finish, reactivate, confirm } = useRunners(mutations, dialogs);

  return {
    dialog: dialogs.dialog,
    notice,
    dismissNotice,
    close: dialogs.close,
    handlers: useHandlers(dialogs.open, reactivate),
    onEdited: finish(SELLER_LISTING_NOTICES.updated),
    confirmDelete: confirm('remove', SELLER_LISTING_NOTICES.deleted),
    confirmPause: confirm('pause', SELLER_LISTING_NOTICES.paused),
    deleting: { isPending: mutations.remove.isPending, error: dialogErrorOf(mutations.remove) },
    pausing: { isPending: mutations.pause.isPending, error: dialogErrorOf(mutations.pause) },
  };
}

export type SellerListingActionsState = ReturnType<typeof useSellerListingActions>;
