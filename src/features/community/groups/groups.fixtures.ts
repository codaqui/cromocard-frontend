import type { GroupCardData, GroupDetail, GroupsPage } from './groups.types';

export function groupCard(overrides: Partial<GroupCardData> = {}): GroupCardData {
  return {
    id: 'g-open',
    name: 'Trocas da Copa 2026',
    description: 'Grupo para completar o álbum da Copa.',
    coverImageUrl: null,
    accessType: 'OPEN',
    memberCount: 184,
    myRole: null,
    myJoinRequest: null,
    ...overrides,
  };
}

export function groupDetail(overrides: Partial<GroupDetail> = {}): GroupDetail {
  return {
    ...groupCard(),
    createdAt: '2026-11-01T12:00:00.000Z',
    admins: [{ id: 'u-ana', name: 'Ana Souza' }],
    ...overrides,
  };
}

export function groupsPage(data: GroupCardData[], page = 1, totalPages = 1): GroupsPage {
  return { data, meta: { page, pageSize: 20, total: data.length, totalPages } };
}
