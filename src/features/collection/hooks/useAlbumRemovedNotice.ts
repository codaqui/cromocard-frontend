import { useLocation, useNavigate } from 'react-router';

import { albumsLabels } from '../collection.labels';

const ALBUM_REMOVED = 'albumRemoved';

export const albumRemovedState = { notice: ALBUM_REMOVED } as const;

function isAlbumRemoved(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'notice' in state
    ? state.notice === ALBUM_REMOVED
    : false;
}

export function useAlbumRemovedNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const state: unknown = location.state;
  const { pathname, search } = location;

  return {
    message: isAlbumRemoved(state) ? albumsLabels.removed : null,
    dismiss: () => void navigate({ pathname, search }, { replace: true, state: null }),
  };
}
