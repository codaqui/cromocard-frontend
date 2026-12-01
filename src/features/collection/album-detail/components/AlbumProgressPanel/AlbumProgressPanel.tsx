import { Icon } from '@/components/Icon/Icon';

import { albumProgressTexts as texts } from '../../album-detail.labels';
import type { AlbumProgress, AvailableProgress } from '../../album-detail.progress';
import styles from './AlbumProgressPanel.module.css';

interface AlbumProgressPanelProps {
  progress: AlbumProgress;
}

function CollectedCards({ progress }: { progress: AvailableProgress }) {
  const { ownedCards, totalCards, missingCards } = progress;
  return (
    <p className={styles.collected}>
      <strong>{ownedCards}</strong> de <strong>{totalCards}</strong> {texts.collected(totalCards)}{' '}
      {texts.missing(missingCards)}
    </p>
  );
}

function ProgressBar({ progress }: { progress: AvailableProgress }) {
  return (
    <progress
      className={styles.bar}
      value={Math.min(progress.ownedCards, progress.totalCards)}
      max={progress.totalCards}
      aria-label={texts.label}
      aria-valuetext={texts.completed(progress.percentage)}
    />
  );
}

function UnavailableProgress() {
  return (
    <section className={styles.panel} aria-label={texts.label}>
      <p className={styles.title}>
        <Icon name="dataUsage" size={16} />
        <strong>{texts.unavailable}</strong>
      </p>
    </section>
  );
}

/** Barra e percentual do álbum; sem total de cartas, só "Progresso indisponível" no lugar dos dois (R6, L8). */
export function AlbumProgressPanel({ progress }: AlbumProgressPanelProps) {
  if (!progress.available) return <UnavailableProgress />;
  return (
    <section className={styles.panel} aria-label={texts.label}>
      <div className={styles.labels}>
        <p className={styles.title}>
          <Icon name="dataUsage" size={16} />
          <span>
            {texts.title} <strong>{texts.completed(progress.percentage)}</strong>
          </span>
        </p>
        <CollectedCards progress={progress} />
      </div>
      <ProgressBar progress={progress} />
    </section>
  );
}
