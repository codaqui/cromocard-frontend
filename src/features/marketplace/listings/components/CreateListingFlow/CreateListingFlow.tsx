import { useNavigate } from 'react-router';

import { paths } from '@/routes/paths';

import { type CreateListingFlowState, stepForError } from '../../hooks/useCreateListingFlow';
import { useCardConditions, useCreateListing } from '../../listings.queries';
import type { CreateListingInput } from '../../listings.schemas';
import type { ConditionOptions, CreatedListing } from '../../listings.types';
import { CreateListingModal } from '../CreateListingModal/CreateListingModal';
import { ListingBlockedDialog } from '../ListingBlockedDialog/ListingBlockedDialog';
import { ListingNoticeDialog } from '../ListingNoticeDialog/ListingNoticeDialog';
import { PrimaryAddressRequiredDialog } from '../PrimaryAddressRequiredDialog/PrimaryAddressRequiredDialog';

const ELIGIBILITY_FAILED = 'Não foi possível verificar se você já pode anunciar. Tente de novo.';

export interface CreateListingFlowProps {
  flow: CreateListingFlowState;
  onConnectAccount: () => void;
  onCreated?: (listing: CreatedListing) => void;
}

function conditionOptionsOf(query: ReturnType<typeof useCardConditions>): ConditionOptions {
  const status = query.isError ? 'error' : query.data ? 'ready' : 'loading';
  return { items: query.data ?? [], status, retry: () => void query.refetch() };
}

function ListingFormStep({ flow, onCreated }: Omit<CreateListingFlowProps, 'onConnectAccount'>) {
  const conditions = useCardConditions();
  const createListing = useCreateListing();

  const submit = (input: CreateListingInput) =>
    createListing.mutate(input, {
      onSuccess: (listing) => {
        flow.close();
        onCreated?.(listing);
      },
      onError: (error) => {
        const step = stepForError(error);
        if (step) flow.showStep(step);
      },
    });

  return (
    <CreateListingModal
      initialCard={flow.card}
      conditions={conditionOptionsOf(conditions)}
      isSubmitting={createListing.isPending}
      apiError={createListing.error}
      onClose={flow.close}
      onSubmit={submit}
    />
  );
}

function UnavailableNotice({ flow }: Pick<CreateListingFlowProps, 'flow'>) {
  return (
    <ListingNoticeDialog
      title={ELIGIBILITY_FAILED}
      actions={[
        { label: 'Agora não', onClick: flow.close, variant: 'secondary' },
        { label: 'Tentar de novo', onClick: flow.retry },
      ]}
      onClose={flow.close}
    />
  );
}

function AddressNotice({ flow }: Pick<CreateListingFlowProps, 'flow'>) {
  const navigate = useNavigate();
  return (
    <PrimaryAddressRequiredDialog
      onClose={flow.close}
      onRegisterAddress={() => void navigate(paths.profile)}
    />
  );
}

export function CreateListingFlow({ flow, onConnectAccount, onCreated }: CreateListingFlowProps) {
  switch (flow.step) {
    case 'unavailable':
      return <UnavailableNotice flow={flow} />;
    case 'blocked':
      return <ListingBlockedDialog onClose={flow.close} onConnectAccount={onConnectAccount} />;
    case 'address':
      return <AddressNotice flow={flow} />;
    case 'form':
      return <ListingFormStep flow={flow} onCreated={onCreated} />;
    default:
      return null;
  }
}
