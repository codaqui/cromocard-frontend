import type { SelectOption } from '@/components/Select/Select';

import type { ListingTagTone } from './components/ListingTag/ListingTag';

import type {
  CardOption,
  SellerListing,
  SellerListingCounts,
  SellerListingsTabId,
} from './listings.types';

export function cardOptionLabel({ name, album, number }: CardOption): string {
  const withAlbum = album ? `${name} - ${album.title}` : name;
  return number ? `${withAlbum} (${number})` : withAlbum;
}

export function catalogHelpOf({ category, album }: CardOption): string {
  const origin = [category?.name, album?.title].filter(Boolean).join(' • ');
  return origin ? `Identificada no catálogo oficial ${origin}` : 'Identificada no catálogo oficial';
}

const NAMED_PHOTO_SLOTS = ['Foto Frontal', 'Foto do Verso'];

export function photoSlotLabelOf(index: number): string {
  return NAMED_PHOTO_SLOTS[index] ?? `Foto ${index + 1}`;
}

export const PHOTO_REJECTED_MESSAGE = 'Envie uma imagem PNG, JPG ou WEBP de até 4 MB.';

interface SellerListingsTab {
  id: SellerListingsTabId;
  label: string;
  emptyMessage: string;
  countOf: (counts: SellerListingCounts) => number;
}

export const SELLER_LISTINGS_TABS: SellerListingsTab[] = [
  {
    id: 'ALL',
    label: 'Todos',
    emptyMessage: 'Não existem anúncios no momento.',
    countOf: ({ active, paused, soldOut }) => active + paused + soldOut,
  },
  {
    id: 'ACTIVE',
    label: 'Ativos',
    emptyMessage: 'Não existem anúncios ativos no momento.',
    countOf: ({ active }) => active,
  },
  {
    id: 'PAUSED',
    label: 'Pausados',
    emptyMessage: 'Não existem anúncios pausados no momento.',
    countOf: ({ paused }) => paused,
  },
  {
    id: 'SOLD_OUT',
    label: 'Esgotados',
    emptyMessage: 'Não existem anúncios esgotados no momento.',
    countOf: ({ soldOut }) => soldOut,
  },
];

export const SELLER_LISTINGS_TAB_BY_ID = Object.fromEntries(
  SELLER_LISTINGS_TABS.map((tab) => [tab.id, tab]),
) as Record<SellerListingsTabId, SellerListingsTab>;

export const sellerListingSortOptions: SelectOption[] = [
  { value: '-createdAt', label: 'Mais recentes' },
  { value: 'price', label: 'Menor preço' },
  { value: '-price', label: 'Maior preço' },
];

interface ListingStatusLabel {
  label: string;
  tone: ListingTagTone;
}

export function sellerListingStatusOf({ status, soldOut }: SellerListing): ListingStatusLabel {
  if (status === 'PAUSED') return { label: 'Pausado', tone: 'warning' };
  if (soldOut) return { label: 'Esgotado', tone: 'danger' };
  return { label: 'Ativo', tone: 'positive' };
}

export const SELLER_LISTING_NOTICES = {
  updated: 'Anúncio atualizado',
  deleted: 'Anúncio excluído',
  paused: 'Anúncio pausado',
  reactivated: 'Anúncio reativado',
} as const;

const SELLER_LISTING_ERRORS: Record<string, string> = {
  LISTING_HAS_PENDING_ORDER:
    'Este anúncio tem uma compra em andamento e não pode ser pausado agora',
  LISTING_HAS_OPEN_ORDERS: 'Este anúncio tem pedidos em andamento e não pode ser excluído',
  STRIPE_ACCOUNT_NOT_READY: 'Não foi possível reativar: sua conta está com restrição',
};

export function sellerListingErrorOf(error: { code?: string; message: string }): string {
  return (error.code && SELLER_LISTING_ERRORS[error.code]) ?? error.message;
}

const lastEditFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function lastEditLabelOf(updatedAt: string): string {
  return `Última edição: ${lastEditFormatter.format(new Date(updatedAt)).replace(', ', ' às ')}`;
}
