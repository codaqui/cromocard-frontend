import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Icon } from '@/components/Icon/Icon';
import { albumBuyMissingPathFor } from '@/routes/paths';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import styles from './AlbumTipBanner.module.css';

export function AlbumTipBanner({ albumId }: { albumId: string }) {
  return (
    <aside className={styles.tip} aria-labelledby="album-tip-title">
      <span className={styles.icon} aria-hidden="true">
        <Icon name="lightbulb" size={22} />
      </span>
      <div className={styles.text}>
        <h2 id="album-tip-title" className={styles.title}>
          {texts.tipTitle}
        </h2>
        <p className={styles.message}>{texts.tipMessage}</p>
      </div>
      <ButtonLink className={styles.buy} to={albumBuyMissingPathFor(albumId)}>
        <Icon name="shoppingBag" size={16} />
        {texts.buyMissing}
      </ButtonLink>
    </aside>
  );
}
