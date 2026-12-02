import { EMPTY_VALUE } from '@/utils/emptyValue';
import { formatReaisWithCents } from '@/utils/formatReais';

const SINGLE_DIGIT = /^\d$/;

export function formatCardNumber(number: string | null): string {
  if (!number) return EMPTY_VALUE;
  return `#${SINGLE_DIGIT.test(number) ? number.padStart(2, '0') : number}`;
}

export function formatAveragePrice(averagePrice: string | null): string {
  return averagePrice === null ? EMPTY_VALUE : formatReaisWithCents(averagePrice);
}

export function numberRangeOf(totalCards: number): string {
  return `${formatCardNumber('1')} a ${formatCardNumber(String(totalCards))}`;
}
