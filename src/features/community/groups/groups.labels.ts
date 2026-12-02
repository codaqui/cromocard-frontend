import type { SelectOption } from '@/components/Select/Select';
import type { TabItem } from '@/components/Tabs/Tabs';

import type { GroupAccessType, GroupSort, GroupTab } from './groups.types';

export const accessTypeLabels: Record<GroupAccessType, string> = {
  OPEN: 'Aberto',
  CLOSED: 'Fechado',
};

export const accessTypeDescriptions: Record<GroupAccessType, string> = {
  OPEN: 'Público • entrada livre',
  CLOSED: 'Restrito • requer aprovação',
};

export const groupTabs: TabItem<GroupTab>[] = [
  { id: 'ALL', label: 'Todos os Grupos' },
  { id: 'MINE', label: 'Meus Grupos' },
  { id: 'ADMIN', label: 'Grupos que Administro' },
];

export const groupSortOptions: (SelectOption & { value: GroupSort })[] = [
  { value: 'MOST_ACTIVE', label: 'Mais Ativos' },
  { value: 'NAME', label: 'Nome (A–Z)' },
];

export const PENDING_LABEL = 'Aguardando aprovação';
export const JOIN_REQUESTED_MESSAGE =
  'Solicitação enviada. Ela está aguardando a aprovação do administrador do grupo.';

export function memberCountLabel(count: number): string {
  return count === 1 ? '1 membro' : `${count.toLocaleString('pt-BR')} membros`;
}
