import type { PaginationMeta } from '@/types/api';

import type { RequestOptions, MyCatalogRequest } from '../customer-requests.types';

export const FUTEBOL = { id: 'cat-futebol', name: 'Futebol' };
export const POKEMON = { id: 'cat-pokemon', name: 'Pokémon' };

export const COPA_2026 = {
  id: 'album-copa',
  title: 'Copa do Mundo 2026',
  publisher: 'Panini',
  franchise: FUTEBOL,
};

export const SEM_FRANQUIA = {
  id: 'album-livre',
  title: 'Álbum sem franquia',
  publisher: null,
  franchise: null,
};

export const cardRequestOptions: RequestOptions = {
  albums: [COPA_2026, SEM_FRANQUIA],
  categories: [FUTEBOL, POKEMON],
  rarities: [{ id: 'rar-lendaria', name: 'Lendária' }],
  languages: [{ id: 'lang-pt', name: 'Português (Brasil)', code: 'pt-BR' }],
  publishers: ['Konami', 'Panini'],
};

export const FRONT_URL = 'https://cdn.cromocard.dev/requests/u/frente.png';

export const myRequest = (overrides: Partial<MyCatalogRequest> = {}): MyCatalogRequest => ({
  id: 'req-1',
  code: '#SOL-0001',
  type: 'CARD',
  status: 'PENDING',
  name: 'Lionel Messi - Golden Ball',
  number: 'GB-10',
  imageUrl: FRONT_URL,
  album: 'Copa do Mundo 2026',
  category: 'Copa do Mundo',
  createdAt: '2026-12-01T08:00:00.000Z',
  ...overrides,
});

export const pageOf = (data: MyCatalogRequest[], total = data.length) => ({
  data,
  meta: { page: 1, pageSize: 3, total, totalPages: Math.ceil(total / 3) } satisfies PaginationMeta,
});

export const imageFile = (name = 'frente.png', type = 'image/png', size = 1024) =>
  new File([new Uint8Array(size)], name, { type });
