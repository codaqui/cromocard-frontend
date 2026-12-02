import { cn } from '@/utils/cn';

import { achievementsLabels } from '../../achievements.labels';
import type { Achievement } from '../../achievements.types';
import styles from './AchievementCard.module.css';

interface AchievementCardProps {
  achievement: Achievement;
  layout: 'mine' | 'public';
  onSelect: (achievementId: string) => void;
}

export function AchievementCard({ achievement, layout, onSelect }: AchievementCardProps) {
  const obtained = achievement.obtainedAt !== null;
  return (
    <li className={styles.item}>
      <button
        type="button"
        className={cn(styles.card, styles[layout], !obtained && styles.locked)}
        aria-label={
          obtained ? achievement.name : `${achievement.name}, ${achievementsLabels.notObtained}`
        }
        onClick={() => onSelect(achievement.id)}
      >
        <span className={styles.icon} aria-hidden="true">
          {achievement.iconUrl}
        </span>
        <span className={styles.name}>{achievement.name}</span>
        <span className={styles.description}>{achievement.description}</span>
      </button>
    </li>
  );
}
