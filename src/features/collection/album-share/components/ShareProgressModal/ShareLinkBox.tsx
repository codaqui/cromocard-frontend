import { Icon } from '@/components/Icon/Icon';

import { albumShareTexts as texts } from '../../album-share.labels';
import { displayUrlOf } from '../../album-share.links';
import type { ShareActions } from '../../hooks/useShareActions';
import styles from './ShareProgressModal.module.css';

interface ShareLinkBoxProps {
  url: string | null;
  actions: ShareActions;
}

function CopyFeedback({ failed }: { failed: boolean }) {
  if (!failed) return null;
  return (
    <p className={styles.error} role="alert">
      {texts.copyFailed}
    </p>
  );
}

function LinkField({ url, actions }: ShareLinkBoxProps) {
  return (
    <div className={styles.linkField}>
      <input
        className={styles.linkInput}
        aria-label={texts.linkLabel}
        value={url ? displayUrlOf(url) : ''}
        readOnly
        disabled={!url}
      />
      <button type="button" className={styles.copy} disabled={!url} onClick={actions.copyLink}>
        <Icon name="contentCopy" size={14} />
        <span aria-live="polite">{actions.link.copied ? texts.copied : texts.copy}</span>
      </button>
    </div>
  );
}

/** "LINK PÚBLICO DO ÁLBUM / CHECKLIST" com "Copiar Link", que troca para "Link copiado" por 2 s (R4, R6). */
export function ShareLinkBox({ url, actions }: ShareLinkBoxProps) {
  return (
    <section className={styles.linkBox} aria-label={texts.linkLabel}>
      <p className={styles.sectionTitle}>{texts.linkTitle}</p>
      <LinkField url={url} actions={actions} />
      <CopyFeedback failed={actions.link.failed} />
      <p className={styles.linkNotice}>
        <Icon name="verifiedUser" size={14} />
        {texts.linkNotice}
      </p>
    </section>
  );
}
