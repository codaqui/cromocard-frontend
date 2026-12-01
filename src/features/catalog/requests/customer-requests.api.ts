import { api } from '@/lib/http';
import type { PaginationParams } from '@/types/api';

import type {
  CreateCatalogRequestInput,
  MyCatalogRequest,
  RequestOptions,
  StoredRequestImage,
} from './customer-requests.types';

const REQUESTS_PATH = '/catalog-requests';
const REQUEST_IMAGES_FOLDER = 'requests';

function imageForm(file: File): FormData {
  const form = new FormData();
  form.append('folder', REQUEST_IMAGES_FOLDER);
  form.append('file', file);
  return form;
}

export const customerRequestsApi = {
  options: () => api.get<RequestOptions>(`${REQUESTS_PATH}/options`),
  listMine: (params: PaginationParams) =>
    api.getPage<MyCatalogRequest>(`/me${REQUESTS_PATH}`, params),
  create: (input: CreateCatalogRequestInput) => api.post<MyCatalogRequest>(REQUESTS_PATH, input),
  uploadImage: (file: File) => api.post<StoredRequestImage>('/uploads', imageForm(file)),
};
