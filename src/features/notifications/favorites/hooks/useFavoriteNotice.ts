import { useState } from 'react';

import type { FavoriteNotice } from '../favorites.types';

export function useFavoriteNotice() {
  const [notice, setNotice] = useState<FavoriteNotice | null>(null);
  return { notice, setNotice, dismissNotice: () => setNotice(null) };
}
