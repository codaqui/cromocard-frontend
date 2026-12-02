import { api } from '@/lib/http';

import type {
  AddressChanges,
  AddressInput,
  MyProfile,
  UpdateMeInput,
  UserAddress,
  ZipCodeLookup,
} from './users.types';

const ME = '/users/me';
const ADDRESSES = '/me/addresses';

function avatarForm(file: File): FormData {
  const form = new FormData();
  form.append('file', file);
  return form;
}

export const profileApi = {
  getMe: () => api.get<MyProfile>(ME),
  updateMe: (input: UpdateMeInput) => api.patch<MyProfile>(ME, input),
  uploadAvatar: (file: File) => api.post<MyProfile>(`${ME}/avatar`, avatarForm(file)),
  removeAvatar: () => api.delete(`${ME}/avatar`),
  listAddresses: () => api.get<UserAddress[]>(ADDRESSES),
  createAddress: (input: AddressInput) => api.post<UserAddress>(ADDRESSES, input),
  updateAddress: (id: string, changes: AddressChanges) =>
    api.patch<UserAddress>(`${ADDRESSES}/${id}`, changes),
  makePrimaryAddress: (id: string) => api.post<UserAddress[]>(`${ADDRESSES}/${id}/make-primary`),
  removeAddress: (id: string) => api.delete(`${ADDRESSES}/${id}`),
  lookupZipCode: (zipCode: string) =>
    api.get<ZipCodeLookup>(`/zip-codes/${zipCode.replace(/\D/g, '')}`),
};
