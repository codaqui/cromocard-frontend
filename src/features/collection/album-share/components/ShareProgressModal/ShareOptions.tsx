import { Switch } from '@/components/Switch/Switch';

import { albumShareTexts as texts } from '../../album-share.labels';
import type { AlbumShare } from '../../album-share.types';
import { useUpdateShowMissing } from '../../album-share.queries';
import styles from './ShareProgressModal.module.css';

function SaveStatus({ failed }: { failed: boolean }) {
  if (failed) {
    return (
      <span className={styles.error} role="alert">
        {texts.saveFailed}
      </span>
    );
  }
  return <span className={styles.autosaved}>{texts.autosaved}</span>;
}

/** "Mostrar as cartas faltantes na página do link", salvo ao mudar (R8, CA7). */
export function ShareOptions({ share }: { share: AlbumShare }) {
  const update = useUpdateShowMissing(share.albumId);
  return (
    <section className={styles.options} aria-label={texts.optionsTitle}>
      <p className={styles.optionsHead}>
        <span className={styles.sectionTitle}>{texts.optionsTitle}</span>
        <SaveStatus failed={update.isError} />
      </p>
      <div className={styles.option}>
        <p className={styles.optionText}>
          <strong>{texts.showMissing}</strong>
          <span>{texts.showMissingHint(share.counts.missing)}</span>
        </p>
        <span className={styles.toggle}>
          <Switch
            label={texts.showMissing}
            checked={share.showMissingOnShare}
            onChange={(checked) => update.mutate(checked)}
          />
        </span>
      </div>
    </section>
  );
}
