import { useRef } from 'react';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';

import { albumShareTexts as texts } from '../../album-share.labels';
import { shareNetworks } from '../../album-share.links';
import type { ShareNetwork } from '../../album-share.types';
import type { ShareActions } from '../../hooks/useShareActions';
import styles from './ShareProgressModal.module.css';

interface ShareFooterProps {
  actions: ShareActions | null;
  canShare: boolean;
  onClose: () => void;
}

const networkIcons: Record<ShareNetwork, IconName> = {
  whatsapp: 'chatBubbleOutline',
  x: 'send',
  facebook: 'peopleOutline',
};

interface ChannelProps {
  actions: ShareActions;
  canShare: boolean;
}

function NetworkButtons({ actions, canShare }: ChannelProps) {
  return shareNetworks.map((network) => (
    <button
      key={network}
      type="button"
      className={styles.channel}
      disabled={!canShare}
      onClick={() => actions.openNetwork(network)}
    >
      <Icon name={networkIcons[network]} size={14} />
      {texts.networks[network]}
    </button>
  ));
}

/** WhatsApp, X, Facebook e "Baixar imagem", que o frame não desenha (L1, L2), no estilo dos botões do modal. */
function ShareChannels({ actions, canShare }: ChannelProps) {
  const anchor = useRef<HTMLDivElement>(null);
  return (
    <div ref={anchor} className={styles.channels} role="group" aria-label={texts.networksLabel}>
      <NetworkButtons actions={actions} canShare={canShare} />
      <button
        type="button"
        className={styles.channel}
        disabled={!canShare}
        onClick={() => anchor.current && actions.image.download(anchor.current)}
      >
        <Icon name="download" size={14} />
        {texts.downloadImage}
      </button>
    </div>
  );
}

function NativeShareButton({ actions, canShare }: ChannelProps) {
  return (
    <button
      type="button"
      className={styles.nativeShare}
      disabled={!canShare}
      onClick={actions.native.share}
    >
      <Icon name="share" size={14} />
      <span aria-live="polite">{actions.native.copied ? texts.copied : texts.nativeShare}</span>
    </button>
  );
}

function FooterAlerts({ actions }: { actions: ShareActions }) {
  const message = actions.image.failed
    ? texts.imageFailed
    : actions.native.failed && texts.copyFailed;
  if (!message) return null;
  return (
    <p className={styles.footerError} role="alert">
      {message}
    </p>
  );
}

export function ShareFooter({ actions, canShare, onClose }: ShareFooterProps) {
  return (
    <div className={styles.footer}>
      {actions && <ShareChannels actions={actions} canShare={canShare} />}
      {actions && <FooterAlerts actions={actions} />}
      <button type="button" className={styles.closeButton} onClick={onClose}>
        {texts.close}
      </button>
      {actions && <NativeShareButton actions={actions} canShare={canShare} />}
    </div>
  );
}
