import type {
  CardCondition,
  CardOption,
  SellerListing,
  SellerListingDetail,
} from '../listings.types';

export const charizard: CardOption = {
  id: '0190a000-0000-7000-8000-000000000001',
  name: 'Charizard VMAX Shiny Secret',
  number: 'SV107/SV122',
  frontImageUrl: null,
  album: { id: '0190a000-0000-7000-8000-000000000002', title: 'Shining Fates' },
  category: { id: '0190a000-0000-7000-8000-000000000003', name: 'Pokémon TCG' },
};

export const conditions: CardCondition[] = ['Mint', 'Near Mint', 'Ótimo', 'Bom', 'Regular'].map(
  (name, index) => ({ id: `condition-${index + 1}`, name, sortOrder: index + 1 }),
);

export const cardPage = (cards: CardOption[]) => ({
  data: cards,
  meta: { page: 1, pageSize: 10, total: cards.length, totalPages: 1 },
});

export const sellerListing = (overrides: Partial<SellerListing> = {}): SellerListing => ({
  id: 'listing-1',
  status: 'ACTIVE',
  soldOut: false,
  price: '1850.00',
  availableQuantity: 2,
  createdAt: '2026-11-20T12:00:00.000Z',
  card: {
    id: 'card-1',
    name: 'Charizard VMAX Shiny',
    frontImageUrl: null,
    album: { title: 'Destinos Brilhantes' },
  },
  condition: { id: 'condition-1', name: 'Mint' },
  ...overrides,
});

export const sellerListingDetail = (
  overrides: Partial<SellerListingDetail> = {},
): SellerListingDetail => ({
  ...sellerListing(),
  description: 'Carta perfeita',
  platformFee: '92.50',
  netAmount: '1757.50',
  updatedAt: '2026-11-30T12:42:00.000Z',
  photos: [
    { url: 'https://cdn/frente.png', sortOrder: 0 },
    { url: 'https://cdn/verso.png', sortOrder: 1 },
  ],
  ...overrides,
});
