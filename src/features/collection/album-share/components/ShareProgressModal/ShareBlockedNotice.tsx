import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { albumShareTexts as texts } from '../../album-share.labels';
import type { AlbumShare } from '../../album-share.types';
import styles from './ShareProgressModal.module.css';

/** Sem nome de usuário, pede para defini-lo no Perfil; com a coleção privada, pede para ligá-la (R16, L7). */
export function ShareBlockedNotice({ share }: { share: AlbumShare }) {
  if (share.username && share.collectionPublic) return null;
  const [message, action, to] = share.username
    ? [texts.privateCollection, texts.privateCollectionAction, paths.settings]
    : [texts.usernameRequired, texts.usernameRequiredAction, paths.profile];
  return (
    <div className={styles.blocked} role="status">
      <Icon name="lock" size={16} />
      <p>{message}</p>
      <ButtonLink to={to} variant="secondary" className={styles.blockedAction}>
        {action}
      </ButtonLink>
    </div>
  );
}
