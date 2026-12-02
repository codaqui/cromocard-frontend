import { api } from '@/lib/http';

import type { ElementOption } from './card-elements.types';

export const cardElementsApi = {
  rarities: () => api.get<ElementOption[]>('/rarities'),
  languages: () => api.get<ElementOption[]>('/languages'),
};
