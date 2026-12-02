import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';

import { profileApi } from './profile.api';
import { usersKeys } from './users.queries';
import type { AddressChanges, MyProfile } from './users.types';

export const profileKeys = {
  addresses: () => [...usersKeys.me(), 'addresses'] as const,
};

function storeMe(queryClient: QueryClient) {
  return (me: MyProfile) => queryClient.setQueryData(usersKeys.me(), me);
}

function refreshAddresses(queryClient: QueryClient) {
  return () => queryClient.invalidateQueries({ queryKey: profileKeys.addresses() });
}

export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: profileApi.updateMe, onSuccess: storeMe(queryClient) });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: profileApi.uploadAvatar, onSuccess: storeMe(queryClient) });
}

export function useRemoveAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profileApi.removeAvatar,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKeys.me() }),
  });
}

export function useMyAddresses() {
  return useQuery({ queryKey: profileKeys.addresses(), queryFn: profileApi.listAddresses });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profileApi.createAddress,
    onSuccess: refreshAddresses(queryClient),
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: AddressChanges }) =>
      profileApi.updateAddress(id, changes),
    onSuccess: refreshAddresses(queryClient),
  });
}

export function useMakePrimaryAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profileApi.makePrimaryAddress,
    onSuccess: (addresses) => queryClient.setQueryData(profileKeys.addresses(), addresses),
  });
}

export function useRemoveAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profileApi.removeAddress,
    onSuccess: refreshAddresses(queryClient),
  });
}

export function useLookupZipCode() {
  return useMutation({ mutationFn: profileApi.lookupZipCode });
}
