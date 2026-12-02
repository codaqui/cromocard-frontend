export const albumFilterTexts = {
  allSelections: 'Todas as seleções',
  selectionsGroup: 'Seleções',
  filterLabel: 'Filtrar por seleção',
  ownedCount: (count: number) => (count === 1 ? '1 figurinha' : `${count} figurinhas`),
  emptyTitle: 'Nenhuma figurinha encontrada para esta categoria',
  emptyMessage: 'Escolha outra seleção ou volte para "Todas as seleções".',
} as const;
