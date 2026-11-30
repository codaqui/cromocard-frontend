import type { ListingDetail } from '../listing-detail.types';
import type { ListingSummary } from '../listings.types';

export const LISTING_ID = '0199a000-0000-7000-8000-000000000020';

export const messiListing: ListingDetail = {
  id: LISTING_ID,
  price: '1750.00',
  availableQuantity: 1,
  availability: 'AVAILABLE',
  card: {
    id: 'card-messi',
    name: 'Lionel Messi',
    number: '10',
    frontImageUrl: 'https://cdn/messi.png',
    album: { title: 'Copa do Mundo 2026' },
    category: { name: 'Seleções' },
    rarity: { name: 'Lendária' },
    language: { name: 'Português - Brasil' },
  },
  condition: { name: 'Bom' },
  seller: {
    id: 'seller-tiago',
    username: 'tiago_trocas',
    location: { city: 'São Paulo', state: 'SP' },
  },
};

export const otherListings: ListingSummary[] = [
  {
    id: 'l2',
    price: '1820.00',
    condition: { name: 'Ótimo' },
    seller: { id: 's2', username: 'ana_cards', location: { city: 'Curitiba', state: 'PR' } },
  },
  {
    id: 'l3',
    price: '1980.00',
    condition: { name: 'Mint' },
    seller: { id: 's3', username: 'copa_trocas', location: null },
  },
];
