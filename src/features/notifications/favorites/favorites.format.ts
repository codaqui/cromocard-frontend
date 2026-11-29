const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatFavoritePrice(amount: string): string {
  return currency.format(Number(amount));
}
