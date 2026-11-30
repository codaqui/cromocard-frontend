import { CARD_LISTINGS_SECTION_ID } from '@/routes/paths';

/** Rola o perfil da carta até a seção de anúncios ("Ver anúncios" e o "Comprar" dos favoritos). */
export function scrollToListings(): void {
  document.getElementById(CARD_LISTINGS_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' });
}
