import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { sellerProfileApi } from './seller-profile.api';

export const sellerProfileKeys = {
  all: ['seller', 'profile'] as const,
};

export function useSellerProfile(enabled = true) {
  return useQuery({ queryKey: sellerProfileKeys.all, queryFn: sellerProfileApi.get, enabled });
}

export function useUpdateSellerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sellerProfileApi.update,
    onSuccess: (profile) => queryClient.setQueryData(sellerProfileKeys.all, profile),
  });
}

export function useUploadLogo() {
  return useMutation({ mutationFn: sellerProfileApi.uploadLogo });
}
