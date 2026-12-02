import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { groupsApi } from './groups.api';
import type { GroupListFilters } from './groups.types';

export const groupsKeys = {
  all: ['groups'] as const,
  lists: () => [...groupsKeys.all, 'list'] as const,
  list: (filters: GroupListFilters) => [...groupsKeys.lists(), filters] as const,
  detail: (groupId: string) => [...groupsKeys.all, 'detail', groupId] as const,
};

export function useGroups(filters: GroupListFilters) {
  return useQuery({
    queryKey: groupsKeys.list(filters),
    queryFn: () => groupsApi.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useGroup(groupId: string) {
  return useQuery({
    queryKey: groupsKeys.detail(groupId),
    queryFn: () => groupsApi.detail(groupId),
  });
}

export function useJoinGroupMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: groupsApi.join,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupsKeys.all }),
  });
}
