import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';
import { Switch } from '@/components/Switch/Switch';
import { paths } from '@/routes/paths';

import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import { useShareCollection } from '../../hooks/useShareCollection';
import { type CollectionSnapshot, downloadCollectionImage, paletteOf } from '../../sharing.image';
import { networkLabels, sharingLabels } from '../../sharing.labels';
import { displayUrlOf, networkShareUrl, shareUrlOf } from '../../sharing.links';
import { snapshotOf } from '../../sharing.snapshot';
import { SHARE_NETWORKS, type ShareNetwork } from '../../sharing.types';
import styles from './ShareCollectionDialog.module.css';

interface ShareCollectionDialogProps {
  open: boolean;
  onClose: () => void;
}

function SnapshotCard({ snapshot }: { snapshot: CollectionSnapshot }) {
  return (
    <div className={styles.snapshot}>
      <span className={styles.avatar} aria-hidden="true">
        {snapshot.initials}
      </span>
      <div className={styles.snapshotText}>
        <p className={styles.eyebrow}>{snapshot.eyebrow}</p>
        <p className={styles.totals}>{snapshot.totals}</p>
        <p className={styles.progress}>{snapshot.progress}</p>
      </div>
    </div>
  );
}

interface LinkRowProps {
  url: string;
  isPublic: boolean;
  copied: boolean;
  onCopy: () => void;
}

function LinkRow({ url, isPublic, copied, onCopy }: LinkRowProps) {
  return (
    <div className={styles.linkRow}>
      <input
        className={styles.link}
        readOnly
        value={displayUrlOf(url)}
        aria-label={sharingLabels.linkField}
        disabled={!isPublic}
      />
      <Button size="sm" className={styles.copy} disabled={!isPublic} onClick={onCopy}>
        <span aria-live="polite">{copied ? sharingLabels.copied : sharingLabels.copy}</span>
      </Button>
    </div>
  );
}

function ShareLink({ url, isPublic }: { url: string; isPublic: boolean }) {
  const { copied, failed, copy } = useCopyFeedback();

  return (
    <div className={styles.linkBlock}>
      <LinkRow url={url} isPublic={isPublic} copied={copied} onCopy={() => void copy(url)} />
      {!isPublic && <p className={styles.warning}>{sharingLabels.privateWarning}</p>}
      {failed && <AlertMessage message={sharingLabels.copyFailed} />}
    </div>
  );
}

function AlertMessage({ message }: { message: string }) {
  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  );
}

const openShare = (network: ShareNetwork, url: string) =>
  window.open(networkShareUrl(network, url), '_blank', 'noopener,noreferrer');

interface ShareButtonsProps {
  url: string;
  isPublic: boolean;
  onDownload: (origin: Element) => void;
}

function DownloadImageButton({ onDownload }: Pick<ShareButtonsProps, 'onDownload'>) {
  return (
    <Button
      variant="secondary"
      size="sm"
      className={styles.network}
      onClick={(event) => onDownload(event.currentTarget)}
    >
      {sharingLabels.downloadImage}
    </Button>
  );
}

function ShareButtons({ url, isPublic, onDownload }: ShareButtonsProps) {
  return (
    <div className={styles.networks}>
      {SHARE_NETWORKS.map((network) => (
        <Button
          key={network}
          variant="secondary"
          size="sm"
          className={styles.network}
          disabled={!isPublic}
          onClick={() => openShare(network, url)}
        >
          {networkLabels[network]}
        </Button>
      ))}
      <DownloadImageButton onDownload={onDownload} />
    </div>
  );
}

type DownloadImage = (origin: Element, username: string) => void;

interface ShareActionsProps {
  username: string;
  isPublic: boolean;
  onDownload: DownloadImage;
}

function ShareActions({ username, isPublic, onDownload }: ShareActionsProps) {
  const url = shareUrlOf(username, window.location.origin);
  const download = (origin: Element) => onDownload(origin, username);

  return (
    <>
      <h3 className={styles.label}>{sharingLabels.publicLink}</h3>
      <ShareLink url={url} isPublic={isPublic} />
      <h3 className={styles.label}>{sharingLabels.shareOn}</h3>
      <ShareButtons url={url} isPublic={isPublic} onDownload={download} />
    </>
  );
}

function UsernameNotice() {
  return (
    <div className={styles.notice}>
      <p>{sharingLabels.usernameRequired}</p>
      <ButtonLink to={paths.profile} variant="secondary" size="sm">
        {sharingLabels.goToProfile}
      </ButtonLink>
    </div>
  );
}

interface PublicSwitchProps {
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

function PublicSwitch({ checked, disabled, onChange }: PublicSwitchProps) {
  return (
    <div className={styles.public}>
      <Switch
        size="sm"
        label={sharingLabels.publicCollection}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      <div className={styles.publicText}>
        <p className={styles.publicTitle}>{sharingLabels.publicCollection}</p>
        <p className={styles.publicHint}>{sharingLabels.publicHint}</p>
      </div>
    </div>
  );
}

/** As cores da imagem saem dos tokens do tema, lidos do próprio botão "Baixar imagem". */
function useDownloadImage(snapshot: CollectionSnapshot) {
  const [failed, setFailed] = useState(false);
  const download: DownloadImage = (origin, username) => {
    const fileName = sharingLabels.imageFileName(username);
    downloadCollectionImage(snapshot, paletteOf(origin), fileName).catch(() => setFailed(true));
  };
  return { failed, download };
}

type ShareState = ReturnType<typeof useShareCollection>;
type Sharing = NonNullable<ShareState['sharing']>;

interface ShareBodyProps {
  sharing: Sharing;
  onDownload: DownloadImage;
}

function ShareBody({ sharing, onDownload }: ShareBodyProps) {
  if (!sharing.username) return <UsernameNotice />;
  return (
    <ShareActions username={sharing.username} isPublic={sharing.isPublic} onDownload={onDownload} />
  );
}

interface SharePanelProps {
  sharing: Sharing;
  snapshot: CollectionSnapshot;
  state: ShareState;
}

function SharePanel({ sharing, snapshot, state }: SharePanelProps) {
  const image = useDownloadImage(snapshot);
  const message = state.actionError?.message ?? (image.failed ? sharingLabels.imageFailed : null);

  return (
    <div className={styles.content}>
      <SnapshotCard snapshot={snapshot} />
      <ShareBody sharing={sharing} onDownload={image.download} />
      <PublicSwitch
        checked={sharing.isPublic}
        disabled={state.update.isPending}
        onChange={(isPublic) => state.update.mutate({ isPublic })}
      />
      {message && <AlertMessage message={message} />}
    </div>
  );
}

function ShareCollectionContent() {
  const state = useShareCollection();
  const { sharing, summary, albums, error } = state;

  if (error) return <ErrorState message={error.message} />;
  if (!sharing || !summary || !albums) return <LoadingState />;
  const snapshot = snapshotOf({ summary, albums, username: sharing.username });
  return <SharePanel sharing={sharing} snapshot={snapshot} state={state} />;
}

export function ShareCollectionDialog({ open, onClose }: ShareCollectionDialogProps) {
  return (
    <Modal
      open={open}
      title={sharingLabels.title}
      subtitle={sharingLabels.subtitle}
      onClose={onClose}
      variant="search"
      footer={
        <Button variant="secondary" className={styles.close} onClick={onClose}>
          {sharingLabels.close}
        </Button>
      }
    >
      <ShareCollectionContent />
    </Modal>
  );
}
