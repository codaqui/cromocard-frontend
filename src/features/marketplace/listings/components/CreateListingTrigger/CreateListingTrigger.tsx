import { Button, type ButtonVariant } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';

import { useCreateListingFlow } from '../../hooks/useCreateListingFlow';
import type { CardOption } from '../../listings.types';
import { CreateListingFlow } from '../CreateListingFlow/CreateListingFlow';

export interface CreateListingTriggerProps {
  label: string;
  icon: IconName;
  canPublish: boolean;
  notReadyReason?: string;
  reasonId?: string;
  card?: CardOption | null;
  onConnectAccount: () => void;
  variant?: ButtonVariant;
  className?: string;
}

export function CreateListingTrigger(props: CreateListingTriggerProps) {
  const flow = useCreateListingFlow();
  const { canPublish, notReadyReason, reasonId } = props;

  return (
    <>
      <Button
        variant={props.variant}
        className={props.className}
        disabled={!canPublish || flow.isChecking}
        aria-busy={flow.isChecking}
        title={canPublish ? undefined : notReadyReason}
        aria-describedby={canPublish ? undefined : reasonId}
        onClick={() => flow.start(props.card)}
      >
        <Icon name={props.icon} size={18} />
        {props.label}
      </Button>
      <CreateListingFlow flow={flow} onConnectAccount={props.onConnectAccount} />
    </>
  );
}
