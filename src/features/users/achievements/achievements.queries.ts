import { useQuery } from '@tanstack/react-query';

import { achievementsApi } from './achievements.api';
import type { AchievementOwner } from './achievements.types';

const ownerKey = (owner: AchievementOwner) => (owner.kind === 'me' ? 'me' : owner.userId);

export const achievementsKeys = {
  all: ['achievements'] as const,
  list: (owner: AchievementOwner) => [...achievementsKeys.all, ownerKey(owner), 'list'] as const,
  detail: (owner: AchievementOwner, achievementId: string) =>
    [...achievementsKeys.all, ownerKey(owner), 'detail', achievementId] as const,
};

export function useAchievements(owner: AchievementOwner) {
  return useQuery({
    queryKey: achievementsKeys.list(owner),
    queryFn: () => achievementsApi.list(owner),
  });
}

export function useAchievementDetail(owner: AchievementOwner, achievementId: string | null) {
  return useQuery({
    queryKey: achievementsKeys.detail(owner, achievementId ?? ''),
    queryFn: () => achievementsApi.getDetail(owner, achievementId ?? ''),
    enabled: achievementId !== null,
    staleTime: 0,
  });
}
