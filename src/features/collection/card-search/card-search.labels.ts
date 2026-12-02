import type { CardSearchResult } from './card-search.types';

export const cardSearchTexts = {
  title: 'Adicionar carta',
  guidance: 'Procure a carta no catálogo pelo nome ou pelo número.',
  empty: 'Nenhuma carta encontrada com os termos informados',
  loading: 'Buscando cartas…',
  error: 'Não foi possível buscar as cartas.',
  close: 'Fechar',
} as const;

const LOOSE_CARD = 'Carta avulsa';

export function cardSearchLineOf({ album, number, variant }: CardSearchResult): string {
  return [album?.title ?? LOOSE_CARD, number && `Nº ${number}`, variant]
    .filter(Boolean)
    .join(' • ');
}
