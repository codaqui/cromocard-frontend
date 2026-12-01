import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { listingsApi } from './listings.api';
import type { UpdateListingInput } from './listings.schemas';
import type { SellerListingsParams } from './listings.types';

export const MIN_CARD_SEARCH_LENGTH = 2;
export const CARD_LISTINGS_PAGE_SIZE = 20;
export const SELLER_LISTINGS_PAGE_SIZE = 20;

export const listingsKeys = {
  all: ['listings'] as const,
  byCard: (cardId: string, excludeListingId = '') =>
    [...listingsKeys.all, 'card', cardId, excludeListingId] as const,
  eligibility: () => [...listingsKeys.all, 'eligibility'] as const,
  cardSearch: (q: string) => [...listingsKeys.all, 'card-search', q] as const,
  conditions: () => [...listingsKeys.all, 'conditions'] as const,
  mine: () => [...listingsKeys.all, 'mine'] as const,
  minePage: (params: SellerListingsParams) => [...listingsKeys.mine(), params] as const,
  mineDetail: (id: string) => [...listingsKeys.mine(), 'detail', id] as const,
};

export const eligibilityQuery = () => ({
  queryKey: listingsKeys.eligibility(),
  queryFn: listingsApi.getEligibility,
  staleTime: 0,
});

export function useCardSearch(q: string) {
  const term = q.trim();
  return useQuery({
    queryKey: listingsKeys.cardSearch(term),
    queryFn: () => listingsApi.searchCards(term),
    enabled: term.length >= MIN_CARD_SEARCH_LENGTH,
    placeholderData: keepPreviousData,
  });
}

export function useCardConditions() {
  return useQuery({
    queryKey: listingsKeys.conditions(),
    queryFn: listingsApi.listConditions,
    staleTime: Infinity,
  });
}

export function useUploadListingPhoto() {
  return useMutation({ mutationFn: listingsApi.uploadPhoto });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: listingsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listingsKeys.mine() }),
  });
}

export function useSellerListings(params: SellerListingsParams) {
  return useQuery({
    queryKey: listingsKeys.minePage(params),
    queryFn: () => listingsApi.listMine(params),
    placeholderData: keepPreviousData,
  });
}

export function useCardListings(cardId: string, excludeListingId?: string) {
  return useInfiniteQuery({
    queryKey: listingsKeys.byCard(cardId, excludeListingId),
    queryFn: ({ pageParam }) =>
      listingsApi.listByCard(cardId, {
        page: pageParam,
        pageSize: CARD_LISTINGS_PAGE_SIZE,
        excludeListingId,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
  });
}

export function useSellerListingDetail(id: string) {
  return useQuery({
    queryKey: listingsKeys.mineDetail(id),
    queryFn: () => listingsApi.getMine(id),
    staleTime: 0,
    gcTime: 0,
  });
}

function useInvalidateListings() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: listingsKeys.all });
}

export function useUpdateListing(id: string) {
  const invalidate = useInvalidateListings();
  return useMutation({
    mutationFn: (input: UpdateListingInput) => listingsApi.update(id, input),
    onSuccess: invalidate,
  });
}

export function useSellerListingMutations() {
  const onSuccess = useInvalidateListings();
  return {
    remove: useMutation({ mutationFn: listingsApi.remove, onSuccess }),
    pause: useMutation({ mutationFn: listingsApi.pause, onSuccess }),
    reactivate: useMutation({ mutationFn: listingsApi.reactivate, onSuccess }),
  };
}
