import type { PaginatedResponse } from '@/types/api';

export type GroupAccessType = 'OPEN' | 'CLOSED';
export type GroupMemberRole = 'MEMBER' | 'ADMIN';
export type GroupTab = 'ALL' | 'MINE' | 'ADMIN';
export type GroupSort = 'MOST_ACTIVE' | 'NAME';

export interface GroupCardData {
  id: string;
  name: string;
  description: string | null;
  coverImageUrl: string | null;
  accessType: GroupAccessType;
  memberCount: number;
  myRole: GroupMemberRole | null;
  myJoinRequest: { status: 'PENDING' | 'APPROVED' | 'REJECTED'; createdAt: string } | null;
}

export interface GroupDetail extends GroupCardData {
  createdAt: string;
  admins: { id: string; name: string }[];
}

export interface GroupListFilters {
  search: string;
  tab: GroupTab;
  sort: GroupSort;
  page: number;
}

export type GroupsPage = PaginatedResponse<GroupCardData>;

export type JoinGroupResult =
  { groupId: string; result: 'MEMBER' } | { groupId: string; result: 'PENDING'; requestId: string };
