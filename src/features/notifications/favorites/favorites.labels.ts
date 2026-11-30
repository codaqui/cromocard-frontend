import type { FavoriteTarget } from './favorites.types';

interface TargetTexts {
  favorited: string;
  added: string;
  removed: string;
  unavailable: string;
}

const byTarget: Record<FavoriteTarget, TargetTexts> = {
  cards: {
    favorited: '♥ Favoritada',
    added: 'Carta adicionada aos favoritos.',
    removed: 'Carta removida dos favoritos.',
    unavailable: 'Esta carta não está disponível para ser favoritada.',
  },
  albums: {
    favorited: '♥ Favoritado',
    added: 'Álbum adicionado aos favoritos.',
    removed: 'Álbum removido dos favoritos.',
    unavailable: 'Este álbum não está disponível para ser favoritado.',
  },
  groups: {
    favorited: '♥ Favoritado',
    added: 'Grupo adicionado aos favoritos.',
    removed: 'Grupo removido dos favoritos.',
    unavailable: 'Este grupo não está disponível para ser favoritado.',
  },
};

const cardsCount = (count: number) => `${count} ${count === 1 ? 'carta' : 'cartas'}`;

export const favoritesTexts = {
  favorite: 'Favoritar',
  byTarget,
  failed: 'Não foi possível atualizar os favoritos. Tente de novo.',
  undo: 'Desfazer',
  tabs: { cards: 'Cartas', albums: 'Álbuns', groups: 'Grupos' },
  tabCount: (label: string, count?: number) =>
    count === undefined ? label : `${label} (${count})`,
  search: 'Buscar nos favoritos...',
  recent: 'Recentes',
  buy: 'Comprar',
  noListings: 'Sem anúncios',
  removeFrom: (name: string) => `Remover ${name} dos favoritos`,
  empty: 'Você ainda não favoritou nenhuma carta.',
  explore: 'Explorar o Marketplace',
  noMatch: 'Nenhuma carta favoritada corresponde à busca.',
  loading: 'Carregando seus favoritos…',
  loadError: 'Não foi possível carregar seus favoritos.',
  subtitle: (album: string | undefined, number: string | null) =>
    [album, number && `Nº ${number}`].filter(Boolean).join(' • '),
  album: {
    details: (publisher: string | null, totalCards: number) =>
      [publisher, cardsCount(totalCards)].filter(Boolean).join(' • '),
    progress: (ownedCards: number, totalCards: number) =>
      `${ownedCards} / ${cardsCount(totalCards)}`,
    percentage: (value: number) => `${value}%`,
    progressLabel: 'Cartas do álbum na sua coleção',
    open: 'Abrir álbum',
    missing: 'Faltantes',
    removed: (title: string) => `Álbum “${title}” removido dos favoritos`,
    empty: 'Você ainda não favoritou nenhum álbum.',
    search: 'Buscar álbuns',
    noMatch: 'Nenhum álbum favoritado corresponde à busca.',
  },
  group: {
    muted: 'Silenciado',
    notificationsOn: 'Notificações ativas',
    openChat: 'Abrir chat',
    empty: 'Você ainda não favoritou nenhum grupo.',
    explore: 'Explorar comunidades',
    noMatch: 'Nenhum grupo favoritado corresponde à busca.',
  },
};

export const failedNotice = { message: favoritesTexts.failed, tone: 'danger' } as const;
