import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';

import { albumShareTexts as texts } from '../../album-share.labels';
import { sharedAlbumUrl } from '../../album-share.links';
import { useAlbumShare } from '../../album-share.queries';
import type { AlbumShare } from '../../album-share.types';
import { type ShareActions, useShareActions } from '../../hooks/useShareActions';
import { ShareProgressCard } from '../ShareProgressCard/ShareProgressCard';
import { ShareQrCode } from '../ShareQrCode/ShareQrCode';
import { ShareBlockedNotice } from './ShareBlockedNotice';
import { ShareFooter } from './ShareFooter';
import { ShareLinkBox } from './ShareLinkBox';
import { ShareOptions } from './ShareOptions';
import styles from './ShareProgressModal.module.css';

interface ShareProgressModalProps {
  open: boolean;
  albumId: string;
  onClose: () => void;
}

const subtitle = (
  <>
    <span>{texts.heading}</span>
    <span>{texts.description}</span>
  </>
);

/** O link só existe com nome de usuário e a coleção pública (R4, R16). */
const shareUrlOf = ({ username, collectionPublic, albumId }: AlbumShare) =>
  username && collectionPublic ? sharedAlbumUrl(window.location.origin, username, albumId) : null;

function ShareContent({
  share,
  url,
  actions,
}: {
  share: AlbumShare;
  url: string | null;
  actions: ShareActions;
}) {
  return (
    <div className={styles.content}>
      <ShareProgressCard card={share} />
      <ShareBlockedNotice share={share} />
      <div className={styles.linkRow}>
        <ShareLinkBox url={url} actions={actions} />
        <ShareQrCode url={url} title={share.title} />
      </div>
      <ShareOptions share={share} />
    </div>
  );
}

function ShareDialog({ share, onClose }: { share: AlbumShare; onClose: () => void }) {
  const url = shareUrlOf(share);
  const actions = useShareActions(share, url);
  return (
    <Modal
      open
      variant="share"
      title={texts.title}
      subtitle={subtitle}
      onClose={onClose}
      footer={<ShareFooter actions={actions} canShare={url !== null} onClose={onClose} />}
    >
      <ShareContent share={share} url={url} actions={actions} />
    </Modal>
  );
}

function ShareDialogState({ albumId, onClose }: Omit<ShareProgressModalProps, 'open'>) {
  const { data, isPending } = useAlbumShare(albumId);
  if (data) return <ShareDialog share={data} onClose={onClose} />;
  return (
    <Modal
      open
      variant="share"
      title={texts.title}
      subtitle={subtitle}
      onClose={onClose}
      footer={<ShareFooter actions={null} canShare={false} onClose={onClose} />}
    >
      {isPending ? <LoadingState /> : <ErrorState message={texts.loadFailed} />}
    </Modal>
  );
}

/** "COMPARTILHAR PROGRESSO DO ÁLBUM" (frame 1160-25301): cartão, link, QR, redes, imagem e a opção das faltantes. */
export function ShareProgressModal({ open, albumId, onClose }: ShareProgressModalProps) {
  if (!open) return null;
  return <ShareDialogState albumId={albumId} onClose={onClose} />;
}
