import type { MyCatalogRequest, RequestAlbumOption } from './customer-requests.types';

const MINUTE_IN_MS = 60 * 1000;
const HOUR_IN_MS = 60 * MINUTE_IN_MS;
const DAY_IN_MS = 24 * HOUR_IN_MS;
const SEPARATOR = ' • ';

const plural = (count: number, singular: string, many: string) =>
  `Há ${count} ${count === 1 ? singular : many}`;

/** "Há 4 horas", como nas linhas de "Minhas solicitações" do Figma (CCD023, L19). */
export function timeAgo(isoDate: string, now = new Date()): string {
  const elapsed = now.getTime() - new Date(isoDate).getTime();
  if (elapsed < MINUTE_IN_MS) return 'Agora';
  if (elapsed < HOUR_IN_MS) return plural(Math.floor(elapsed / MINUTE_IN_MS), 'minuto', 'minutos');
  if (elapsed < DAY_IN_MS) return plural(Math.floor(elapsed / HOUR_IN_MS), 'hora', 'horas');
  return plural(Math.floor(elapsed / DAY_IN_MS), 'dia', 'dias');
}

export function requestTitle({ name, number }: Pick<MyCatalogRequest, 'name' | 'number'>): string {
  return number ? `${name} #${number}` : name;
}

export function requestSubtitle(request: MyCatalogRequest, now = new Date()): string {
  const where = request.album ?? request.category;
  const when = timeAgo(request.createdAt, now);
  return where ? `${where}${SEPARATOR}${when}` : when;
}

export function albumOptionLabel({ title, publisher }: RequestAlbumOption): string {
  return publisher ? `${title} — ${publisher}` : title;
}

export function joinDetails(details: (string | null | undefined)[]): string {
  return details.filter(Boolean).join(SEPARATOR);
}

export function photosAttachedLabel(hasBack: boolean): string {
  return hasBack ? '2 Fotos Anexadas (Frente e Verso)' : '1 Foto Anexada (Frente)';
}

/** A linha da capa na confirmação do álbum, no lugar das fotos da carta (CCD010, L10). */
export function coverAttachedLabel(hasCover: boolean): string {
  return hasCover ? '1 Foto Anexada (Capa)' : 'Sem foto da capa';
}
