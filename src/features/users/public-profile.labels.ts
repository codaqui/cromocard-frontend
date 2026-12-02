import type { PublicProfile } from './public-profile.types';

const monthYear = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const publicProfileLabels = {
  pageTitle: 'Perfil do colecionador',
  sellerBadge: 'Vendedor',
  payoutBadge: 'Conta de recebimento verificada',
  completedSales: 'Vendas concluídas',
  activeListings: 'Anúncios ativos',
  report: 'Denunciar perfil',
  privacyNotice:
    'O perfil público mostra só o nome de usuário, a cidade, as vendas e os anúncios ativos. Nome completo, e-mail, CPF e endereço nunca aparecem.',
  notFound: 'Perfil não encontrado',
  notFoundDescription: 'Este perfil não existe ou não está disponível.',
  loadError: 'Não foi possível carregar o perfil.',
  loading: 'Carregando perfil…',
  noUsername: '—',
};

export function memberSinceLabel(memberSince: string): string {
  return `desde ${monthYear.format(new Date(memberSince))}`;
}

export function profileSubtitle(profile: Pick<PublicProfile, 'location' | 'memberSince'>): string {
  const since = memberSinceLabel(profile.memberSince);
  if (!profile.location) return since;
  return `${profile.location.city} - ${profile.location.state} • ${since}`;
}

export function sellerListingsTitle(username: string | null, total: number): string {
  return `Anúncios ativos de ${username ?? publicProfileLabels.noUsername} (${total})`;
}
