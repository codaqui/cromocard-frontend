import { api } from '@/lib/http';

import type { CreateListingInput, UpdateListingInput } from './listings.schemas';
import type {
  CardCondition,
  CardListingsParams,
  ListingSummary,
  CardOption,
  CreatedListing,
  ListingEligibility,
  SellerListing,
  SellerListingDetail,
  SellerListingsMeta,
  SellerListingsParams,
  StoredListingPhoto,
} from './listings.types';

const CARD_SEARCH_PAGE_SIZE = 10;

function photoForm(file: File): FormData {
  const form = new FormData();
  form.append('folder', 'listings');
  form.append('file', file);
  return form;
}

export const listingsApi = {
  listByCard: (cardId: string, params: CardListingsParams) =>
    api.getPage<ListingSummary>(`/cards/${cardId}/listings`, { ...params, sort: 'price' }),
  listMine: (params: SellerListingsParams) =>
    api.getPage<SellerListing, SellerListingsMeta>('/me/listings', params),
  getMine: (id: string) => api.get<SellerListingDetail>(`/me/listings/${id}`),
  update: (id: string, input: UpdateListingInput) =>
    api.patch<SellerListingDetail>(`/me/listings/${id}`, input),
  remove: (id: string) => api.delete(`/me/listings/${id}`),
  pause: (id: string) => api.post<SellerListing>(`/me/listings/${id}/pause`),
  reactivate: (id: string) => api.post<SellerListing>(`/me/listings/${id}/reactivate`),
  getEligibility: () => api.get<ListingEligibility>('/me/listings/eligibility'),
  create: (input: CreateListingInput) => api.post<CreatedListing>('/me/listings', input),
  searchCards: (q: string) =>
    api.getPage<CardOption>('/cards', { q, pageSize: CARD_SEARCH_PAGE_SIZE }),
  listConditions: () => api.get<CardCondition[]>('/card-conditions'),
  uploadPhoto: (file: File) => api.post<StoredListingPhoto>('/uploads', photoForm(file)),
};
