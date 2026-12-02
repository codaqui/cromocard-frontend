import type { BadgeTone } from '@/components/Badge/Badge';

import type {
  CardStatusCounts,
  CollectionCardItem,
  CollectionCardStatus,
  AlbumsSort,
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

export const albumsSortLabels: Record<AlbumsSort, string> = {
  recent: 'Ordenar por: Mais recentes',
  progress: 'Ordenar por: Maior progresso',
  name: 'Ordenar por: Nome',
};

export const albumsLabels = {
  eyebrow: 'Minha coleção',
  title: 'Meus álbuns',
  subtitle:
    'Acompanhe o progresso de cada álbum e marque as cartas que você tem, as que faltam e as repetidas.',
  share: 'Compartilhar coleção',
  request: 'Solicitar álbum',
  browseCatalog: 'Ver catálogo',
  allCategories: (count: number) => `Todos (${count})`,
  category: (name: string, count: number) => `${name} (${count})`,
  categoriesLabel: 'Filtrar álbuns por categoria',
  sortLabel: 'Ordenar álbuns',
  search: 'Buscar álbum pelo nome ou ano',
  noAlbumsFound: (text: string) => `Nenhum álbum encontrado para "${text}"`,
  albums: 'Álbuns',
  albumsUnit: 'coleções',
  albumsHint: 'na sua coleção',
  owned: 'Cartas que possuo',
  ownedUnit: (total: number) => `de ${total}`,
  ownedHint: (count: number) => `+${count} esta semana`,
  missing: 'Cartas faltantes',
  missingUnit: 'para fechar',
  extra: 'Repetidas',
  extraUnit: 'unidades',
  cardsOf: (owned: number, total: number) => `${owned} de ${total} cartas`,
  completed: (percent: string) => `${percent} concluído`,
  missingTitle: 'Faltantes',
  missingCards: (count: number) => (count === 1 ? '1 carta restante' : `${count} cartas restantes`),
  fewMissing: (count: number) => (count === 1 ? 'Apenas 1 carta!' : `Apenas ${count} cartas!`),
  extraTitle: 'Repetidas',
  extraCopies: (count: number) => `${count} a mais`,
  nearlyComplete: 'Quase completo!',
  year: (year: number) => `Ano ${year}`,
  open: 'Abrir álbum',
  options: (title: string) => `Opções do álbum ${title}`,
  reset: 'Resetar progresso',
  remove: 'Remover da minha coleção',
  removeTitle: 'Remover o álbum da sua coleção?',
  removeMessage: (title: string) =>
    `${title} sai da sua lista de álbuns e as marcações das cartas são apagadas. O álbum continua no catálogo: você pode adicioná-lo de novo quando quiser.`,
  removeConfirm: 'Remover álbum',
  removing: 'Aguarde…',
  cancel: 'Cancelar',
  removed: 'Álbum removido da sua coleção',
  emptyTitle: 'Você ainda não tem álbuns',
  emptyMessage:
    'Procure um álbum no catálogo e use "Adicionar à minha coleção". Não achou? Peça o cadastro.',
  requestTitle: 'Não encontrou a coleção que você coleciona?',
  requestMessage: 'Peça o cadastro: a equipe da CromoCard analisa e avisa você pela notificação.',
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
