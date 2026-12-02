import { Icon } from '@/components/Icon/Icon';

import {
  PUBLIC_PROFILE_BASE,
  profileCardTexts as texts,
  profileRoleLabels,
} from '../../profile.labels';
import { memberSinceYearOf, profileInitialsOf } from '../../profile.format';
import type { MyProfile } from '../../users.types';
import styles from './ProfileCard.module.css';

interface ProfileCardProps {
  me: MyProfile;
  onChangePhoto: () => void;
  onRemovePhoto: () => void;
}

function ProfileAvatar({ me }: { me: MyProfile }) {
  const { avatarUrl } = me.profile;
  return (
    <div className={styles.avatar}>
      {avatarUrl ? (
        <img className={styles.photo} src={avatarUrl} alt={`Foto de ${me.name}`} />
      ) : (
        <span aria-hidden="true">{profileInitialsOf(me.name)}</span>
      )}
    </div>
  );
}

function PublicIdentity({ username }: { username: string }) {
  return (
    <>
      <p className={styles.username}>@{username}</p>
      <p className={styles.link}>
        <Icon name="link" size={12} />
        {`${PUBLIC_PROFILE_BASE}${username}`}
      </p>
    </>
  );
}

function PhotoActions({ me, onChangePhoto, onRemovePhoto }: ProfileCardProps) {
  return (
    <div className={styles.photoActions}>
      <button type="button" className={styles.changePhoto} onClick={onChangePhoto}>
        <Icon name="addPhoto" size={14} />
        {texts.changePhoto}
      </button>
      <button
        type="button"
        className={styles.removePhoto}
        aria-label={texts.removePhoto}
        disabled={!me.profile.avatarUrl}
        onClick={onRemovePhoto}
      >
        <Icon name="delete" size={16} />
      </button>
    </div>
  );
}

function ProfileFacts({ me }: { me: MyProfile }) {
  return (
    <dl className={styles.facts}>
      <div className={styles.fact}>
        <dt className={styles.factStatus}>
          <Icon name="trophy" size={12} />
          {texts.status}
        </dt>
        <dd>{profileRoleLabels[me.role]}</dd>
      </div>
      <div className={styles.fact}>
        <dt className={styles.factMember}>
          <Icon name="calendarMonth" size={12} />
          {texts.member}
        </dt>
        <dd>{texts.memberSince(memberSinceYearOf(me.createdAt))}</dd>
      </div>
    </dl>
  );
}

export function ProfileCard(props: ProfileCardProps) {
  const { me } = props;
  return (
    <section className={styles.card} aria-label="Cartão do perfil">
      <ProfileAvatar me={me} />
      <h2 className={styles.name}>{me.name}</h2>
      {me.username && <PublicIdentity username={me.username} />}
      <PhotoActions {...props} />
      <p className={styles.hint}>{texts.photoHint}</p>
      <ProfileFacts me={me} />
    </section>
  );
}
