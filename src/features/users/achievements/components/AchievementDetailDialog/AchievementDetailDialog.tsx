import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';

import { achievementsLabels, obtainedOnLabel } from '../../achievements.labels';
import { useAchievementDetail } from '../../achievements.queries';
import type { AchievementDetail, AchievementOwner } from '../../achievements.types';
import styles from './AchievementDetailDialog.module.css';

interface AchievementDetailDialogProps {
  owner: AchievementOwner;
  achievementId: string | null;
  onClose: () => void;
}

function DetailBody({ detail }: { detail: AchievementDetail }) {
  return (
    <div className={styles.body}>
      <span className={styles.icon} aria-hidden="true">
        {detail.iconUrl}
      </span>
      <p className={styles.description}>{detail.description}</p>
      <dl className={styles.facts}>
        <dt>{achievementsLabels.criteria}</dt>
        <dd>{detail.criteria}</dd>
      </dl>
      <p className={styles.status}>
        {detail.obtainedAt ? obtainedOnLabel(detail.obtainedAt) : achievementsLabels.notObtained}
      </p>
    </div>
  );
}

export function AchievementDetailDialog({
  owner,
  achievementId,
  onClose,
}: AchievementDetailDialogProps) {
  const query = useAchievementDetail(owner, achievementId);
  const title = query.data?.name ?? achievementsLabels.publicTitle;
  return (
    <Modal
      open={achievementId !== null}
      title={title}
      onClose={onClose}
      variant="dense"
      size="narrow"
    >
      {query.isPending && <LoadingState />}
      {query.isError && <p role="alert">{achievementsLabels.unavailable}</p>}
      {query.data && <DetailBody detail={query.data} />}
    </Modal>
  );
}
