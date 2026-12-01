const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatPrice(amount: string): string {
  return reais.format(Number(amount));
}

export function joinMeta(...parts: (string | null | undefined)[]): string {
  return parts.filter((part): part is string => Boolean(part)).join(' • ');
}

export function salesLabel(count: number): string {
  return count === 1 ? '1 venda' : `${count} vendas`;
}
