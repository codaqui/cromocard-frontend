import { useState } from 'react';
import { useNavigate } from 'react-router';

import { groupPathFor } from '@/routes/paths';

import { JOIN_REQUESTED_MESSAGE } from '../groups.labels';
import { useJoinGroupMutation } from '../groups.queries';
import type { JoinGroupResult } from '../groups.types';

export interface JoinNotice {
  message: string;
  tone: 'success' | 'danger';
}

const errorNotice = (error: Error): JoinNotice => ({ message: error.message, tone: 'danger' });

export function useJoinGroup() {
  const navigate = useNavigate();
  const mutation = useJoinGroupMutation();
  const [notice, setNotice] = useState<JoinNotice | null>(null);

  const onJoined = (joined: JoinGroupResult) => {
    if (joined.result === 'MEMBER') {
      void navigate(groupPathFor(joined.groupId));
      return;
    }
    setNotice({ message: JOIN_REQUESTED_MESSAGE, tone: 'success' });
  };

  const join = (groupId: string) =>
    mutation.mutate(groupId, {
      onSuccess: onJoined,
      onError: (error) => setNotice(errorNotice(error)),
    });

  return {
    join,
    joiningId: mutation.isPending ? mutation.variables : undefined,
    notice,
    dismissNotice: () => setNotice(null),
  };
}
