import type { SearchCounts, SearchTab } from './search.types';

const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString('pt-BR')} ${count === 1 ? one : many}`;

const tabNames: Record<SearchTab, string> = {
  tudo: 'Tudo',
  cartas: 'Cartas',
  usuarios: 'Usuários',
  grupos: 'Grupos',
  albuns: 'Álbuns',
};

export const searchLabels = {
  eyebrow: 'BUSCA',
  title: (term: string) => `Resultados para “${term}”`,
  summary: ({ cards, users, groups, albums }: SearchCounts) =>
    [
      plural(cards, 'carta', 'cartas'),
      plural(users, 'usuário', 'usuários'),
      plural(groups, 'grupo', 'grupos'),
    ].join(', ') + ` e ${plural(albums, 'álbum', 'álbuns')}`,
  noTermTitle: 'Pesquisar',
  noTermMessage:
    'Digite pelo menos 2 caracteres na barra de busca para ver cartas, usuários, grupos e álbuns.',
  tabsLabel: 'Resultados da busca',
  tabName: (tab: SearchTab) => tabNames[tab],
  tab: (tab: SearchTab, count: number) => `${tabNames[tab]} (${count.toLocaleString('pt-BR')})`,
  sections: { listings: 'Cartas', users: 'Usuários', groupsAndAlbums: 'Grupos e álbuns' },
  seeAllFeminine: 'Ver todas →',
  seeAll: 'Ver todos →',
  sales: (count: number) => plural(count, 'venda', 'vendas'),
  seeProfile: 'Ver perfil',
  members: (count: number) => plural(count, 'membro', 'membros'),
  open: 'PÚBLICO',
  closed: 'REQUER APROVAÇÃO',
  joinGroup: 'Entrar no grupo',
  requestEntry: 'Solicitar entrada',
  albumTitle: (title: string) => `Álbum ${title}`,
  albumMeta: (category: string | undefined, cards: number) =>
    [category, plural(cards, 'carta', 'cartas')].filter(Boolean).join(' • '),
  official: 'ÁLBUM OFICIAL',
  seeAlbum: 'Ver álbum',
  zeroResults: '0 resultados',
  emptyTitle: 'Nenhum resultado encontrado para o termo pesquisado',
  emptyMessage: 'Confira a grafia ou busque pelo nome da coleção.',
  loadMore: 'Carregar mais',
  loadingMore: 'Carregando mais…',
  loading: 'Buscando…',
  error: 'Não foi possível carregar a busca.',
  joinGroupLogin: 'Faça login para entrar no grupo. É rápido e grátis.',
  catalog: {
    search: 'Buscar carta pelo nome ou número',
    filters: 'Filtros das cartas',
    album: 'Coleção',
    category: 'Categoria',
    rarity: 'Raridade',
    language: 'Idioma',
    all: 'Todas',
    allLanguages: 'Todos',
    number: (number: string) => `Nº ${number}`,
    empty: 'Nenhuma carta encontrada com os termos informados',
    notFound: 'Não encontrou a carta?',
    requestCard: 'Solicitar cadastro da carta →',
  },
} as const;
