export function initialsOf(username: string | null): string {
  return (username ?? '?').slice(0, 2).toUpperCase();
}

const listingPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatListingPrice(price: string): string {
  return listingPrice.format(Number(price));
}
