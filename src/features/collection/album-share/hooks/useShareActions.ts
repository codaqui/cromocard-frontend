import { useState } from 'react';

import { downloadShareImage, paletteOf } from '../album-share.image';
import { networkShareUrl } from '../album-share.links';
import { shareImageFileName } from '../album-share.format';
import { shareSnapshotOf } from '../album-share.snapshot';
import type { AlbumShareCard, ShareNetwork } from '../album-share.types';
import { useCopyFeedback } from './useCopyFeedback';

/** "Compartilhar Link Público": o compartilhamento do navegador e, sem suporte, copia o link (R5, L2). */
function useNativeShare(title: string, url: string | null) {
  const fallback = useCopyFeedback();
  const share = () => {
    if (!url) return;
    if (typeof navigator.share !== 'function') {
      void fallback.copy(url);
      return;
    }
    navigator.share({ title, url }).catch(() => undefined);
  };
  return { share, copied: fallback.copied, failed: fallback.failed };
}

/** "Baixar imagem": o PNG do cartão no navegador (R12, L1). */
function useImageDownload(card: AlbumShareCard) {
  const [failed, setFailed] = useState(false);
  const download = (element: Element) => {
    setFailed(false);
    const file = shareImageFileName(card.title);
    downloadShareImage(shareSnapshotOf(card), paletteOf(element), file).catch(() =>
      setFailed(true),
    );
  };
  return { download, failed };
}

export function useShareActions(card: AlbumShareCard, url: string | null) {
  const link = useCopyFeedback();
  const native = useNativeShare(card.title, url);
  const image = useImageDownload(card);
  const openNetwork = (network: ShareNetwork) => {
    if (url) window.open(networkShareUrl(network, url), '_blank', 'noopener,noreferrer');
  };
  const copyLink = () => {
    if (url) void link.copy(url);
  };
  return { link, copyLink, native, image, openNetwork };
}

export type ShareActions = ReturnType<typeof useShareActions>;
