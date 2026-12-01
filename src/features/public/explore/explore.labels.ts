export const exploreLabels = {
  eyebrow: 'Marketplace',
  title: 'Explorar marketplace',
  description: 'Encontre cartas anunciadas por colecionadores de todo o Brasil.',
  search: 'Buscar por carta ou coleção',
  category: 'Categoria:',
  condition: 'Condição:',
  price: 'Preço:',
  seller: 'Vendedor:',
  allSellers: 'Todos',
  sellerSearch: 'Buscar vendedor',
  noSellers: 'Nenhum vendedor encontrado.',
  sellerSummary: (location: string | null, count: number) =>
    [location, `${count} ${count === 1 ? 'anúncio ativo' : 'anúncios ativos'}`]
      .filter(Boolean)
      .join(' • '),
  sellerWithoutListings: 'Este vendedor não possui anúncios ativos.',
  sellerWithoutListingsHint:
    'Escolha outro vendedor ou limpe os filtros para ver todos os anúncios.',
  sort: 'Ordenar:',
  all: 'Todas',
  anyPrice: 'Qualquer valor',
  priceFrom: 'De (R$)',
  priceTo: 'Até (R$)',
  applyPrice: 'Aplicar',
  sorts: { '-createdAt': 'Mais recentes', price: 'Menor preço', '-price': 'Maior preço' },
  clearFilters: 'Limpar filtros',
  removeFilter: (label: string) => `Remover filtro ${label}`,
  total: (count: number) =>
    `${count.toLocaleString('pt-BR')} ${count === 1 ? 'anúncio' : 'anúncios'}`,
  loadMore: 'Carregar mais cartas',
  loadingMore: 'Carregando…',
  emptyTitle: 'Nenhum anúncio encontrado',
  emptyMessage:
    'Nenhum anúncio combina com esses filtros. Tente outra categoria ou uma faixa de preço maior.',
  error: 'Não foi possível carregar os anúncios.',
} as const;
