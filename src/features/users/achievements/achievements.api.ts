import { api } from '@/lib/http';

import type { Achievement, AchievementDetail, AchievementOwner } from './achievements.types';

const basePathOf = (owner: AchievementOwner) =>
  owner.kind === 'me' ? '/users/me/achievements' : `/profiles/${owner.userId}/achievements`;

export const achievementsApi = {
  list: (owner: AchievementOwner) => api.get<Achievement[]>(basePathOf(owner)),
  getDetail: (owner: AchievementOwner, achievementId: string) =>
    api.get<AchievementDetail>(`${basePathOf(owner)}/${achievementId}`),
};
