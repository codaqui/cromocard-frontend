import { slugify } from '@/lib/slug';

const timeFormatter = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dayFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });

const sameDay = (first: Date, second: Date) => first.toDateString() === second.toDateString();

function dayOf(date: Date, now: Date): string {
  if (sameDay(date, now)) return 'hoje';
  const formatter = date.getFullYear() === now.getFullYear() ? dayFormatter : fullDateFormatter;
  return `em ${formatter.format(date)}`;
}

/** "hoje às 14:32" ou "em 28/11 às 10:05" (L5); de outro ano, com o ano. */
export function formatUpdatedAt(isoDate: string, now = new Date()): string {
  const date = new Date(isoDate);
  return `${dayOf(date, now)} às ${timeFormatter.format(date)}`;
}

/** O número da carta como no cartão do Figma ("Nº 07"), com dois dígitos quando é um só. */
export function formatHighlightNumber(number: string): string {
  return /^\d$/.test(number) ? number.padStart(2, '0') : number;
}

export function shareImageFileName(title: string): string {
  return `progresso-${slugify(title)}.png`;
}
