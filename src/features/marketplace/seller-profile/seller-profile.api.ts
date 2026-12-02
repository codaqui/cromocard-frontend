import { api } from '@/lib/http';

import type { SellerProfile, StoredLogo, UpdateSellerProfileInput } from './seller-profile.types';

const SELLER_PROFILE_PATH = '/me/seller-profile';

function logoForm(file: File): FormData {
  const form = new FormData();
  form.append('folder', 'avatars');
  form.append('file', file);
  return form;
}

export const sellerProfileApi = {
  get: () => api.get<SellerProfile>(SELLER_PROFILE_PATH),
  update: (input: UpdateSellerProfileInput) => api.patch<SellerProfile>(SELLER_PROFILE_PATH, input),
  uploadLogo: (file: File) => api.post<StoredLogo>('/uploads', logoForm(file)),
};
