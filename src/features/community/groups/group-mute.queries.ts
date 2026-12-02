import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { groupMuteApi } from './group-mute.api';
import type { GroupMuteState, MutePeriod } from './group-mute.types';

export const groupMuteKeys = {
  all: ['group-mute'] as const,
  group: (groupId: string) => [...groupMuteKeys.all, groupId] as const,
};

const UNMUTED: GroupMuteState = { mutedUntil: null, untilReactivated: false };

export function useGroupMute(groupId: string) {
  return useQuery({
    queryKey: groupMuteKeys.group(groupId),
    queryFn: () => groupMuteApi.state(groupId),
  });
}

function useSetMuteState(groupId: string) {
  const queryClient = useQueryClient();
  return (state: GroupMuteState) => queryClient.setQueryData(groupMuteKeys.group(groupId), state);
}

export function useMuteGroup(groupId: string) {
  const setState = useSetMuteState(groupId);
  return useMutation({
    mutationFn: (period: MutePeriod) => groupMuteApi.mute(groupId, period),
    onSuccess: setState,
  });
}

export function useUnmuteGroup(groupId: string) {
  const setState = useSetMuteState(groupId);
  return useMutation({
    mutationFn: () => groupMuteApi.unmute(groupId),
    onSuccess: () => setState(UNMUTED),
  });
}
