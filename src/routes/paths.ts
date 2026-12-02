import type { UserRole } from '@/types/authenticated-user';

export const paths = {
  home: '/',
  dashboard: '/inicio',
  login: '/login',
  googleLogin: '/login/google',
  register: '/cadastro',
  forgotPassword: '/esqueci-senha',
  resetPassword: '/redefinir-senha',
  checkEmail: '/confirme-seu-email',
  verifyEmail: '/confirmar-email',
  profile: '/profile',
  marketplace: '/marketplace',
  terms: '/termos',
  search: '/pesquisar',
  categories: '/categorias',
  albums: '/albuns',
  albumDetail: '/albuns/:id',
  albumBuyMissing: '/albuns/:id/comprar-faltantes',
  albumRemove: '/albuns/:id/remover',
  sharedAlbum: '/u/:username/albuns/:albumId',
  albumRequest: '/albuns/solicitar',
  albumReset: '/albuns/:id/resetar',
  communities: '/comunidades',
  newGroup: '/comunidades/novo',
  group: '/comunidades/:id',
  help: '/ajuda',
  howItWorks: '/como-funciona',
  settings: '/configuracoes',
  notifications: '/notificacoes',
  favorites: '/favoritos',
  favoriteAlbums: '/favoritos/albuns',
  favoriteGroups: '/favoritos/grupos',
  suggestions: '/sugestoes',
  myCatalogRequests: '/solicitacoes',
  messages: '/mensagens',
  publicProfile: '/usuarios/:id',
  sharedCollection: '/u/:username',
  catalogAlbum: '/catalogo/albuns/:id',
  cardRequest: '/cartas/solicitar',
  cardProfile: '/cartas/:id',
  listingDetail: '/anuncios/:id',
  checkout: '/anuncios/:id/checkout',
  listingContact: '/anuncios/:id/contato',
  listingReport: '/anuncios/:id/denunciar',
  myOrders: '/pedidos',
  paymentResult: '/pedidos/:id/pagamento',
  orderDetail: '/pedidos/:id',
  seller: {
    overview: '/vendedor',
    stripeReturn: '/vendedor/stripe/retorno',
    stripeRefresh: '/vendedor/stripe/renovar',
    store: '/vendedor/loja',
    listings: '/vendedor/anuncios',
    sales: '/vendedor/pedidos',
  },
  backoffice: {
    root: '/backoffice',
    dashboard: '/backoffice/dashboard',
    users: '/backoffice/users',
    userDetail: '/backoffice/users/:id',
    notifications: '/backoffice/notifications',
    catalog: '/backoffice/catalog',
    orders: '/backoffice/orders',
    communities: '/backoffice/communities',
    reports: '/backoffice/reports',
    requests: '/backoffice/requests',
    auditLogs: '/backoffice/audit-logs',
    settings: '/backoffice/settings',
  },
} as const;

export const homePathByRole: Record<UserRole, string> = {
  CUSTOMER: paths.dashboard,
  SELLER: paths.dashboard,
  ADMIN: paths.backoffice.dashboard,
};

export const EMAIL_CONFIRMED_PARAM = 'confirmado';

export const loginAfterEmailConfirmedPath = `${paths.login}?${EMAIL_CONFIRMED_PARAM}=1`;

export const ACCOUNT_DELETED_PARAM = 'conta-excluida';

export const loginAfterAccountDeletedPath = `${paths.login}?${ACCOUNT_DELETED_PARAM}=1`;

export const PASSWORD_CHANGED_PARAM = 'senha-alterada';

export const loginAfterPasswordChangedPath = `${paths.login}?${PASSWORD_CHANGED_PARAM}=1`;

export function checkEmailPathFor(email: string): string {
  return `${paths.checkEmail}?${new URLSearchParams({ email }).toString()}`;
}

export function searchPathFor(term: string, tab = 'tudo'): string {
  return `${paths.search}?${new URLSearchParams({ q: term, tipo: tab }).toString()}`;
}

export function userDetailPathFor(id: string): string {
  return `${paths.backoffice.users}/${id}`;
}

export function catalogDraftsPathFor(name: string): string {
  const query = new URLSearchParams({ status: 'DRAFT', q: name });
  return `${paths.backoffice.catalog}?${query.toString()}`;
}

export type MarketplaceSort = 'recentes';

export function marketplacePathFor({ sort }: { sort: MarketplaceSort }): string {
  return `${paths.marketplace}?${new URLSearchParams({ ordem: sort }).toString()}`;
}

export function albumDetailPathFor(id: string): string {
  return paths.albumDetail.replace(':id', id);
}

export function albumBuyMissingPathFor(id: string): string {
  return paths.albumBuyMissing.replace(':id', id);
}

export function albumRemovePathFor(id: string): string {
  return paths.albumRemove.replace(':id', id);
}

/** Página pública do progresso do álbum, o link do compartilhar progresso (CCD020, L6). */
export function sharedAlbumPathFor(username: string, albumId: string): string {
  return paths.sharedAlbum
    .replace(':username', encodeURIComponent(username))
    .replace(':albumId', albumId);
}

export function albumActionPathFor(path: typeof paths.albumReset, id: string): string {
  return path.replace(':id', id);
}

export function groupPathFor(id: string): string {
  return paths.group.replace(':id', id);
}

export function groupShareUrlFor(id: string): string {
  return `${window.location.origin}${groupPathFor(id)}`;
}

export function cardProfilePathFor(id: string): string {
  return paths.cardProfile.replace(':id', id);
}

/** Id da seção de anúncios no perfil da carta; o perfil rola até ela quando a URL tem o hash. */
export const CARD_LISTINGS_SECTION_ID = 'anuncios';

export function cardListingsPathFor(id: string): string {
  return `${cardProfilePathFor(id)}#${CARD_LISTINGS_SECTION_ID}`;
}

export function listingDetailPathFor(id: string): string {
  return paths.listingDetail.replace(':id', id);
}

export function publicProfilePathFor(userId: string): string {
  return paths.publicProfile.replace(':id', userId);
}

/** Página pública do colecionador, o link de compartilhamento da coleção (CCD012, L2). */
export function sharedCollectionPathFor(username: string): string {
  return paths.sharedCollection.replace(':username', encodeURIComponent(username));
}

export function catalogAlbumPathFor(albumId: string): string {
  return paths.catalogAlbum.replace(':id', albumId);
}

export function listingActionPathFor(
  path: typeof paths.checkout | typeof paths.listingContact | typeof paths.listingReport,
  id: string,
): string {
  return path.replace(':id', id);
}

export function orderPathFor(
  path: typeof paths.paymentResult | typeof paths.orderDetail,
  id: string,
): string {
  return path.replace(':id', id);
}
