import type { AlbumCard, AlbumCardCounts, CardStatusTab } from './album-detail.types';

export const albumDetailTexts = {
  breadcrumbLabel: 'Caminho',
  home: 'Início',
  albums: 'Álbuns',
  collectionSelect: 'COLEÇÃO:',
  share: 'Compartilhar progresso',
  addCard: '+ Adicionar carta',
  moreActions: 'Mais ações do álbum',
  searchPlaceholder: 'Buscar carta pelo nome ou número',
  numberFilter: (range: string) => `Nº (${range})`,
  teamsFilter: 'Todas as seleções',
  languagesFilter: 'Todos os idiomas',
  raritiesFilter: 'Raridades',
  tabsLabel: 'Cartas por status',
  sortLabel: 'Ordenar por:',
  sortValue: (range: string) => `Número (${range})`,
  gridView: 'Exibir em grade',
  listView: 'Exibir em lista',
  cardsTitle: 'Catálogo de Cartas',
  showing: (shown: number, total: number) => `Exibindo ${shown} de ${total} itens`,
  markersHint: 'Clique nos marcadores',
  markersHintOr: 'ou',
  markersHintEnd: 'para atualizar instantaneamente.',
  averagePrice: 'Preço médio:',
  quantity: 'Qtd:',
  quantityInput: 'Quantidade da carta',
  editQuantity: 'Clique para digitar a quantidade',
  decrease: 'Diminuir a quantidade',
  increase: 'Aumentar a quantidade',
  remove: 'Remover da coleção',
  removeTitle: (name: string) => `Remover ${name} da sua coleção?`,
  removeMessage: (name: string) =>
    `${name} fica como faltante neste álbum e a quantidade volta a 0. Você pode marcá-la de novo quando quiser.`,
  removeConfirm: 'Remover carta',
  removeCancel: 'Cancelar',
  details: 'Ver Detalhes',
  markersLabel: 'Status na coleção',
  saveFailed: 'Não foi possível salvar. Verifique a conexão e tente novamente.',
  loadMore: 'Carregar mais',
  loadingMore: 'Carregando…',
  emptyTitle: 'Nenhuma carta cadastrada para este álbum ainda',
  notFoundTitle: 'Álbum não encontrado',
  notFoundMessage: 'Este álbum não está na sua coleção.',
  tipTitle: 'Dica: marque cada carta do álbum',
  tipMessage:
    'Marque Possuo, Falta ou Repetida em cada carta: o progresso do álbum é recalculado na hora. As repetidas podem ser anunciadas no marketplace.',
  buyMissing: 'Comprar Faltantes',
  cardsCount: (total: number) => `${total} cartas catalogadas`,
} as const;

const cardsWord = (count: number) => (count === 1 ? 'carta' : 'cartas');

/** Painel "Progresso do Álbum" e os indicadores do cabeçalho do detalhe (CCD019, frame 1160-23696). */
export const albumProgressTexts = {
  label: 'Progresso do álbum',
  title: 'Progresso do Álbum:',
  completed: (percentage: number) => `${percentage}% Concluído`,
  collected: (total: number) => (total === 1 ? 'carta colecionada' : 'cartas colecionadas'),
  missing: (missing: number) =>
    missing === 1 ? '(Falta apenas 1 carta)' : `(Faltam apenas ${missing} cartas)`,
  unavailable: 'Progresso indisponível',
  statsLabel: 'Resumo do álbum',
  ownedTitle: 'NO ÁLBUM',
  ownedUnit: (owned: number, percentage?: number) =>
    percentage === undefined ? cardsWord(owned) : `${cardsWord(owned)} (${percentage}%)`,
  missingTitle: 'FALTANTES',
  missingUnit: 'para fechar',
  extraTitle: 'REPETIDAS',
  extraUnit: 'a mais',
  valueTitle: 'VALOR ESTIMADO',
} as const;

export const markerLabels = { OWNED: 'Possuo', MISSING: 'Falta', DUPLICATE: 'Repetida' } as const;

export const cardStatusTabs: { id: CardStatusTab; label: string; count: keyof AlbumCardCounts }[] =
  [
    { id: 'ALL', label: 'Todas', count: 'all' },
    { id: 'OWNED', label: 'Possuo', count: 'owned' },
    { id: 'MISSING', label: 'Faltantes', count: 'missing' },
    { id: 'DUPLICATE', label: 'Repetidas', count: 'duplicateCards' },
  ];

const extraCopiesLabel = (extraCopies: number) =>
  extraCopies === 1 ? '1 REPETIDA' : `${extraCopies} REPETIDAS`;

export function cardStatusLabel({ status, quantity }: Pick<AlbumCard, 'status' | 'quantity'>) {
  if (status === 'DUPLICATE') return extraCopiesLabel(quantity - 1);
  return status === 'OWNED' ? 'NO ÁLBUM' : 'FALTANDO';
}

export const albumActionsTexts = {
  reset: 'Resetar progresso',
  remove: 'Remover da minha coleção',
  resetTitle: 'Resetar o progresso do álbum?',
  resetMessage: (title: string) =>
    `Todas as marcações do álbum ${title} (possuo, faltante, repetida e quantidades) serão apagadas e o progresso volta a 0%. Isso não pode ser desfeito.`,
  cancel: 'Cancelar',
  resetConfirm: 'Resetar progresso',
  resetting: 'Resetando…',
  resetDone: 'Progresso do álbum resetado',
};
