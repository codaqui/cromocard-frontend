import type { UseQueryResult } from '@tanstack/react-query';
import { useId, useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { cn } from '@/utils/cn';

import { achievementsLabels, counterLabel } from '../../achievements.labels';
import { useAchievements } from '../../achievements.queries';
import type { Achievement, AchievementOwner } from '../../achievements.types';
import { AchievementCard } from '../AchievementCard/AchievementCard';
import { AchievementDetailDialog } from '../AchievementDetailDialog/AchievementDetailDialog';
import styles from './AchievementShowcase.module.css';

type Layout = 'mine' | 'public';

interface AchievementShowcaseProps {
  owner: AchievementOwner;
}

interface ShowcaseContentProps {
  query: UseQueryResult<Achievement[]>;
  layout: Layout;
  onSelect: (achievementId: string) => void;
}

function counterText(achievements: Achievement[]) {
  const obtained = achievements.filter(({ obtainedAt }) => obtainedAt !== null).length;
  return obtained === 0 ? achievementsLabels.empty : counterLabel(obtained, achievements.length);
}

function ShowcaseContent({ query, layout, onSelect }: ShowcaseContentProps) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState message={achievementsLabels.loadError} />;
  return (
    <ul className={cn(styles.grid, styles[layout])}>
      {query.data.map((achievement) => (
        <AchievementCard
          key={achievement.id}
          achievement={achievement}
          layout={layout}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

export function AchievementShowcase({ owner }: AchievementShowcaseProps) {
  const query = useAchievements(owner);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const titleId = useId();
  const layout: Layout = owner.kind === 'me' ? 'mine' : 'public';
  if (layout === 'public' && query.data?.length === 0) return null;
  return (
    <section className={cn(styles.section, styles[layout])} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {layout === 'mine' ? achievementsLabels.myTitle : achievementsLabels.publicTitle}
        </h2>
        {layout === 'mine' && query.data && (
          <p className={styles.counter}>{counterText(query.data)}</p>
        )}
      </header>
      <ShowcaseContent query={query} layout={layout} onSelect={setSelectedId} />
      <AchievementDetailDialog
        owner={owner}
        achievementId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </section>
  );
}
