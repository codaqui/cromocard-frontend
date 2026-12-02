export const MUTE_PERIODS = ['ONE_HOUR', 'EIGHT_HOURS', 'ONE_WEEK', 'UNTIL_REACTIVATED'] as const;
export type MutePeriod = (typeof MUTE_PERIODS)[number];

export interface GroupMuteState {
  mutedUntil: string | null;
  untilReactivated: boolean;
}

export interface MuteTarget {
  id: string;
  name: string;
}
