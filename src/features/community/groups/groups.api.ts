import { api } from '@/lib/http';

import type { GroupCardData, GroupDetail, GroupListFilters, JoinGroupResult } from './groups.types';

const BASE_URL = '/groups';

export const GROUPS_PAGE_SIZE = 20;

export const groupsApi = {
  list: ({ search, tab, sort, page }: GroupListFilters) =>
    api.getPage<GroupCardData>(BASE_URL, {
      search: search || undefined,
      tab,
      sort,
      page,
      pageSize: GROUPS_PAGE_SIZE,
    }),
  detail: (groupId: string) => api.get<GroupDetail>(`${BASE_URL}/${groupId}`),
  join: (groupId: string) => api.post<JoinGroupResult>(`${BASE_URL}/${groupId}/join`),
};
