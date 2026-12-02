export interface Achievement {
  id: string;
  name: string;
  description: string;
  iconUrl: string | null;
  obtainedAt: string | null;
}

export interface AchievementDetail extends Achievement {
  criteria: string;
}

export type AchievementOwner = { kind: 'me' } | { kind: 'profile'; userId: string };
