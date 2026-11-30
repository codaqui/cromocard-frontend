import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { downloadFile } from '@/lib/download-file';

import { catalogApi } from './catalog.api';
import { isDraftCard } from './catalog.format';
import type { AlbumInput, CardSave, CategoryInput } from './catalog.schemas';
import type {
  BulkDeleteCardsInput,
  Card,
  CardDuplicatesParams,
  Category,
  CatalogItemRef,
  ListAlbumsParams,
  ListCardsParams,
  ListCategoriesParams,
  UploadImageVariables,
} from './catalog.types';

const IMPORT_TEMPLATE_FILE_NAME = 'modelo-importacao-cartas.csv';

export const catalogKeys = {
  all: ['catalog'] as const,
  lists: () => [...catalogKeys.all, 'list'] as const,
  albums: (params: ListAlbumsParams) => [...catalogKeys.lists(), 'albums', params] as const,
  cards: (params: ListCardsParams) => [...catalogKeys.lists(), 'cards', params] as const,
  categories: (params: ListCategoriesParams) =>
    [...catalogKeys.lists(), 'categories', params] as const,
  allCategories: () => [...catalogKeys.lists(), 'categories', 'all'] as const,
  summary: () => [...catalogKeys.lists(), 'summary'] as const,
  rarities: () => [...catalogKeys.all, 'rarities'] as const,
  languages: () => [...catalogKeys.all, 'languages'] as const,
  defaultCategories: () => [...catalogKeys.all, 'default-categories'] as const,
  uploads: () => [...catalogKeys.all, 'upload'] as const,
  duplicates: (params: CardDuplicatesParams) => [...catalogKeys.all, 'duplicates', params] as const,
};

function useCatalogMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: catalogKeys.lists() }),
  });
}

export function useAlbumsList(params: ListAlbumsParams) {
  return useQuery({
    queryKey: catalogKeys.albums(params),
    queryFn: () => catalogApi.listAlbums(params),
    placeholderData: keepPreviousData,
  });
}

export function useCardsList(params: ListCardsParams) {
  return useQuery({
    queryKey: catalogKeys.cards(params),
    queryFn: () => catalogApi.listCards(params),
    placeholderData: keepPreviousData,
  });
}

export function useCategoriesList(params: ListCategoriesParams) {
  return useQuery({
    queryKey: catalogKeys.categories(params),
    queryFn: () => catalogApi.listCategories(params),
    placeholderData: keepPreviousData,
  });
}

const CATEGORY_PAGE_SIZE = 100;

const listCategoryPage = (page: number) =>
  catalogApi.listCategories({ page, pageSize: CATEGORY_PAGE_SIZE });

async function listAllCategories(): Promise<Category[]> {
  const first = await listCategoryPage(1);
  const remaining = Math.max(first.meta.totalPages - 1, 0);
  const nextPages = Array.from({ length: remaining }, (_, index) => index + 2);
  const rest = await Promise.all(nextPages.map((page) => listCategoryPage(page)));
  return [first, ...rest].flatMap(({ data }) => data);
}

export function useAllCategories() {
  return useQuery({ queryKey: catalogKeys.allCategories(), queryFn: listAllCategories });
}

export function useCatalogSummary() {
  return useQuery({ queryKey: catalogKeys.summary(), queryFn: catalogApi.getSummary });
}

export function useBulkDeleteCards() {
  return useCatalogMutation((input: BulkDeleteCardsInput) => catalogApi.bulkDeleteCards(input));
}

export function useRarities() {
  return useQuery({ queryKey: catalogKeys.rarities(), queryFn: catalogApi.listRarities });
}

export function useDefaultCategoryBacks() {
  return useQuery({
    queryKey: catalogKeys.defaultCategories(),
    queryFn: catalogApi.listDefaultCategories,
  });
}

export function useLanguages() {
  return useQuery({ queryKey: catalogKeys.languages(), queryFn: catalogApi.listLanguages });
}

export function useSaveAlbum(id?: string) {
  return useCatalogMutation((input: AlbumInput) =>
    id ? catalogApi.updateAlbum(id, input) : catalogApi.createAlbum(input),
  );
}

function saveExistingCard(card: Card, { input, intent }: CardSave): Promise<Card> {
  const publishesDraft = isDraftCard(card) && intent === 'ACTIVE';
  return publishesDraft
    ? catalogApi.publishCard(card.id, input)
    : catalogApi.updateCard(card.id, input);
}

export function useSaveCard(card?: Card) {
  return useCatalogMutation((save: CardSave) =>
    card ? saveExistingCard(card, save) : catalogApi.createCard(save.input, save.intent),
  );
}

const DUPLICATE_MIN_NAME_LENGTH = 2;

export function useCardDuplicates(params: CardDuplicatesParams) {
  return useQuery({
    queryKey: catalogKeys.duplicates(params),
    queryFn: () => catalogApi.findCardDuplicates(params),
    enabled: params.name.length >= DUPLICATE_MIN_NAME_LENGTH,
    placeholderData: keepPreviousData,
  });
}

export function useSaveCategory(id?: string) {
  return useCatalogMutation((input: CategoryInput) =>
    id ? catalogApi.updateCategory(id, input) : catalogApi.createCategory(input),
  );
}

export function useDeleteCatalogItem() {
  return useCatalogMutation(({ kind, id }: CatalogItemRef) => catalogApi.deleteItem(kind, id));
}

export function useUploadImage() {
  return useMutation({
    mutationKey: catalogKeys.uploads(),
    mutationFn: ({ folder, file }: UploadImageVariables) => catalogApi.uploadImage(folder, file),
  });
}

export function useImportCards() {
  return useCatalogMutation((file: File) => catalogApi.importCards(file));
}

export function useDownloadImportTemplate() {
  return useMutation({
    mutationFn: async () =>
      downloadFile(await catalogApi.downloadImportTemplate(), IMPORT_TEMPLATE_FILE_NAME),
  });
}
