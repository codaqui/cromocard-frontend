export const favoritesTexts = {
  favorite: 'Favoritar',
  favorited: '♥ Favoritada',
  added: 'Carta adicionada aos favoritos.',
  removed: 'Carta removida dos favoritos.',
  unavailable: 'Esta carta não está disponível para ser favoritada.',
  failed: 'Não foi possível atualizar os favoritos. Tente de novo.',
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
};
