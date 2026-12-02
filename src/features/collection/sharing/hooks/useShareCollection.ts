import { useEffect } from 'react';

import {
  useCollectionSummary,
  useMyAlbums,
  useUpdateCollectionPrivacy,
} from '../../collection.queries';
import { useCollectionSharing, useGenerateShareLink } from '../sharing.queries';
import type { CollectionSharing } from '../sharing.types';

function needsShareLink(sharing: CollectionSharing | undefined): boolean {
  if (!sharing?.isPublic || !sharing.username) return false;
  return sharing.shareLink !== sharing.username;
}

/** Com a coleção pública e o nome de usuário, grava o link uma vez por abertura do modal (CA1). */
function useSyncShareLink(sharing: CollectionSharing | undefined) {
  const generate = useGenerateShareLink();
  const { mutate, isIdle } = generate;
  const shouldGenerate = isIdle && needsShareLink(sharing);

  useEffect(() => {
    if (shouldGenerate) mutate();
  }, [shouldGenerate, mutate]);

  return generate;
}

export function useShareCollection() {
  const sharing = useCollectionSharing();
  const summary = useCollectionSummary();
  const albums = useMyAlbums('recent');
  const update = useUpdateCollectionPrivacy();
  const generate = useSyncShareLink(sharing.data);
  const queries = [sharing, summary, albums];

  return {
    sharing: sharing.data,
    summary: summary.data,
    albums: albums.data,
    isPending: queries.some((query) => query.isPending),
    error: queries.find((query) => query.error)?.error ?? null,
    update,
    actionError: update.error ?? generate.error,
  };
}
