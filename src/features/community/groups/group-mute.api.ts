import { api } from '@/lib/http';

import type { GroupMuteState, MutePeriod } from './group-mute.types';

const muteUrl = (groupId: string) => `/groups/${groupId}/mute`;

export const groupMuteApi = {
  state: (groupId: string) => api.get<GroupMuteState>(muteUrl(groupId)),
  mute: (groupId: string, period: MutePeriod) =>
    api.put<GroupMuteState>(muteUrl(groupId), { period }),
  unmute: (groupId: string) => api.delete(muteUrl(groupId)),
};
