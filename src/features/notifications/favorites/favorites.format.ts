const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const integer = new Intl.NumberFormat('pt-BR');

const SKIPPED_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
const STARTS_WITH_LETTER = /^\p{L}/u;
const INITIALS_LENGTH = 2;

const isInitialWord = (word: string) =>
  STARTS_WITH_LETTER.test(word) && !SKIPPED_WORDS.has(word.toLocaleLowerCase('pt-BR'));

export function formatFavoritePrice(amount: string): string {
  return currency.format(Number(amount));
}

export function groupInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(isInitialWord)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word.charAt(0).toLocaleUpperCase('pt-BR'))
    .join('');
}

export function formatMemberCount(count: number): string {
  return `${integer.format(count)} ${count === 1 ? 'membro' : 'membros'}`;
}
