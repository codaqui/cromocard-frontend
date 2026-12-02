import { useState } from 'react';

import { Icon } from '@/components/Icon/Icon';

import { useGroupMute, useMuteGroup, useUnmuteGroup } from '../../group-mute.queries';
import type { GroupMuteState, MuteTarget } from '../../group-mute.types';
import { MuteGroupDialog } from '../MuteGroupDialog/MuteGroupDialog';
import { UnmuteGroupDialog } from '../UnmuteGroupDialog/UnmuteGroupDialog';
import styles from './GroupMuteBell.module.css';

export interface GroupMuteBellProps {
  group: MuteTarget;
}

const isMuted = (state?: GroupMuteState) => Boolean(state?.mutedUntil);

const ERROR_MESSAGE = 'Não foi possível salvar. Tente de novo.';

interface DialogProps {
  group: MuteTarget;
  state?: GroupMuteState;
  onClose: () => void;
}

function MuteDialogs({ group, state, onClose }: DialogProps) {
  const mute = useMuteGroup(group.id);
  const unmute = useUnmuteGroup(group.id);
  if (state && isMuted(state)) {
    return (
      <UnmuteGroupDialog
        groupName={group.name}
        state={state}
        isSubmitting={unmute.isPending}
        errorMessage={unmute.isError ? ERROR_MESSAGE : undefined}
        onClose={onClose}
        onConfirm={() => unmute.mutate(undefined, { onSuccess: onClose })}
      />
    );
  }
  return (
    <MuteGroupDialog
      groupName={group.name}
      isSubmitting={mute.isPending}
      errorMessage={mute.isError ? ERROR_MESSAGE : undefined}
      onClose={onClose}
      onConfirm={(period) => mute.mutate(period, { onSuccess: onClose })}
    />
  );
}

export function GroupMuteBell({ group }: GroupMuteBellProps) {
  const [open, setOpen] = useState(false);
  const { data } = useGroupMute(group.id);
  const muted = isMuted(data);
  return (
    <>
      <button
        type="button"
        className={styles.bell}
        data-muted={muted}
        aria-label={muted ? 'Grupo silenciado: reativar notificações' : 'Silenciar notificações'}
        onClick={() => setOpen(true)}
      >
        <Icon name={muted ? 'notificationsOff' : 'notifications'} size={20} />
      </button>
      {open && <MuteDialogs group={group} state={data} onClose={() => setOpen(false)} />}
    </>
  );
}
