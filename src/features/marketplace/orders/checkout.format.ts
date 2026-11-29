import type { SellerLocation } from '../listings/listing-detail.types';
import type { Address, ShippingOption } from './checkout.types';

export { initialsOf } from '../listings/listings.format';

const CODE_DIGITS = 5;
const CENTS = 100;

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatMoney(amount: string | number): string {
  return money.format(Number(amount));
}

export function totalOf(price: string, shipping: string | null): string {
  const cents = Math.round(Number(price) * CENTS) + Math.round(Number(shipping ?? 0) * CENTS);
  return (cents / CENTS).toFixed(2);
}

export function orderCodeOf(code: number): string {
  return `#PED-${String(code).padStart(CODE_DIGITS, '0')}`;
}

export function shippingNameOf({ carrier, service }: ShippingOption): string {
  return `${carrier} ${service}`;
}

export function deliveryTextOf({ deliveryDays }: ShippingOption): string {
  const unit = deliveryDays === 1 ? 'dia útil' : 'dias úteis';
  return `Entrega em até ${deliveryDays} ${unit}`;
}

export type AddressLine = Pick<
  Address,
  'street' | 'number' | 'complement' | 'neighborhood' | 'city' | 'state' | 'zipCode'
>;

export function addressLineOf(address: AddressLine): string {
  const street = [`${address.street}, ${address.number}`, address.complement, address.neighborhood]
    .filter(Boolean)
    .join(' - ');
  return `${street}, ${address.city} - ${address.state} • CEP ${address.zipCode}`;
}

export function locationOf(location: SellerLocation | null): string | null {
  return location ? `${location.city} - ${location.state}` : null;
}

export function maskCpfInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}
