import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { formatReais } from '@/utils/formatReais';

import { albumProgressTexts as texts } from '../../album-detail.labels';
import type { AlbumProgress } from '../../album-detail.progress';
import type { AlbumCardCounts } from '../../album-detail.types';
import styles from './AlbumStats.module.css';

type StatTone = 'owned' | 'missing' | 'extra' | 'worth';

interface AlbumStatProps {
  tone: StatTone;
  icon: IconName;
  title: string;
  value: string;
  unit?: string;
}

function AlbumStat({ tone, icon, title, value, unit }: AlbumStatProps) {
  return (
    <li className={cn(styles.stat, styles[tone])}>
      <span className={styles.icon}>
        <Icon name={icon} size={24} />
      </span>
      <p className={styles.title}>{title}</p>
      <p className={styles.figure}>
        <span className={styles.value}>{value}</span>
        {unit && <span className={styles.unit}>{unit}</span>}
      </p>
    </li>
  );
}

interface AlbumStatsProps {
  progress: AlbumProgress;
  counts: Pick<AlbumCardCounts, 'extraCopies'>;
  estimatedValue: string;
}

/** Sem total de cartas, "NO ÁLBUM" fica sem percentual e "FALTANTES" com traço (L12). */
function ownedAndMissing(progress: AlbumProgress): AlbumStatProps[] {
  const owned = progress.ownedCards;
  const ownedStat = { tone: 'owned', icon: 'checkCircle', title: texts.ownedTitle } as const;
  const missingStat = { tone: 'missing', icon: 'pending', title: texts.missingTitle } as const;
  if (!progress.available) {
    return [
      { ...ownedStat, value: String(owned), unit: texts.ownedUnit(owned) },
      { ...missingStat, value: EMPTY_VALUE },
    ];
  }
  return [
    { ...ownedStat, value: String(owned), unit: texts.ownedUnit(owned, progress.percentage) },
    { ...missingStat, value: String(progress.missingCards), unit: texts.missingUnit },
  ];
}

/** "NO ÁLBUM", "FALTANTES", "REPETIDAS" e "VALOR ESTIMADO" do cabeçalho do detalhe (R10). */
export function AlbumStats({ progress, counts, estimatedValue }: AlbumStatsProps) {
  const stats: AlbumStatProps[] = [
    ...ownedAndMissing(progress),
    {
      tone: 'extra',
      icon: 'swapHoriz',
      title: texts.extraTitle,
      value: String(counts.extraCopies),
      unit: texts.extraUnit,
    },
    {
      tone: 'worth',
      icon: 'payments',
      title: texts.valueTitle,
      value: formatReais(estimatedValue),
    },
  ];
  return (
    <ul className={styles.stats} aria-label={texts.statsLabel}>
      {stats.map((stat) => (
        <AlbumStat key={stat.tone} {...stat} />
      ))}
    </ul>
  );
}
