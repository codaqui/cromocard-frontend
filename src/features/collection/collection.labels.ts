import type { BadgeTone } from '@/components/Badge/Badge';

import type {
  CardStatusCounts,
  CollectionCardItem,
  CollectionCardStatus,
} from './collection.types';

export const EMPTY_VALUE = '—';

export type CollectionCardsTab = 'all' | CollectionCardStatus;

const statusLabels: Record<CollectionCardStatus, string> = {
  OWNED: 'Possuo',
  MISSING: 'Faltante',
  DUPLICATE: 'Repetida',
};

export const statusTones: Record<CollectionCardStatus, BadgeTone> = {
  OWNED: 'positive',
  MISSING: 'warning',
  DUPLICATE: 'info',
};

export function statusLabelOf({
  status,
  quantity,
}: Pick<CollectionCardItem, 'status' | 'quantity'>) {
  const label = statusLabels[status];
  return status === 'DUPLICATE' ? `${label} (x${quantity})` : label;
}

const tabLabels: Record<CollectionCardsTab, string> = {
  all: 'Todas',
  OWNED: 'Possuo',
  MISSING: 'Faltantes',
  DUPLICATE: 'Repetidas',
};

const tabCounts: Record<CollectionCardsTab, keyof CardStatusCounts> = {
  all: 'all',
  OWNED: 'owned',
  MISSING: 'missing',
  DUPLICATE: 'duplicateCards',
};

export const collectionCardsTabs: CollectionCardsTab[] = ['all', 'OWNED', 'MISSING', 'DUPLICATE'];

export const statusFilterLabel = 'Status das cartas';

export function tabLabelOf(tab: CollectionCardsTab, counts: CardStatusCounts): string {
  return `${tabLabels[tab]} (${counts[tabCounts[tab]]})`;
}

export function priceLabelOf({ status }: Pick<CollectionCardItem, 'status'>): string {
  return status === 'MISSING' ? 'Menor anúncio' : 'Preço médio';
}

export const collectionLabels = {
  greeting: (firstName: string) => `Olá, ${firstName}`,
  memberSince: (since: string) => `Colecionador desde ${since}`,
  eyebrow: 'Minha coleção',
  shareCollection: 'Compartilhar coleção',
  editProfile: 'Editar perfil',
  averageProgress: (percent: string) => `${percent} de completude média`,
  emptyTitle: 'Sua coleção ainda está vazia',
  emptyMessage: 'Adicione o primeiro álbum para acompanhar suas cartas por aqui.',
  activeAlbums: (count: number) => (count === 1 ? '1 álbum ativo' : `${count} álbuns ativos`),
  variation: (variation: string) => `${variation} em 30 dias`,
  featuredAlbum: (title: string) => `Álbum em destaque: ${title}`,
  featuredProgress: (owned: number, total: number, percent: string) =>
    `${owned} de ${total} cartas • ${percent} completo`,
  addFirstAlbum: 'Adicionar Primeiro Álbum',
  searchPlaceholder: 'Buscar carta na coleção',
  noCardsFound: 'Nenhuma carta encontrada',
  sortByValue: 'Ordenar: Maior valor',
  allCategories: 'Todas',
};

export const privacyTexts = {
  title: 'Privacidade',
  subtitle: 'Quem pode ver sua coleção.',
  switchLabel: 'Coleção pública',
  hint: 'Outros colecionadores veem seus álbuns e o link de compartilhar funciona. Desligada, só você vê.',
  savedPublic: 'Coleção pública: outros colecionadores veem seus álbuns.',
  savedPrivate: 'Coleção privada: só você vê seus álbuns.',
  saveError: 'Não foi possível salvar a privacidade. Tente de novo.',
  loadError: 'Não foi possível carregar a privacidade.',
};
