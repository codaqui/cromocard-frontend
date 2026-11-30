import type { FavoriteAlbum, FavoriteAlbumProgress } from './favorites.types';

export function aFavoriteAlbum(
  id: string,
  title: string,
  progress: FavoriteAlbumProgress | null = null,
): FavoriteAlbum {
  return {
    id: `fav-${id}`,
    favoritedAt: '2026-11-28T12:00:00.000Z',
    album: { id, title, publisher: 'Panini', totalCards: 680, coverUrl: `https://cdn/${id}.png` },
    progress,
  };
}
