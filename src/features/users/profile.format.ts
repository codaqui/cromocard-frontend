import type { UserAddress } from './users.types';

export function profileInitialsOf(name: string): string {
  const [first = '', ...rest] = name.trim().split(/\s+/).filter(Boolean);
  const last = rest.at(-1) ?? '';
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export function memberSinceYearOf(createdAt: string): number {
  return new Date(createdAt).getUTCFullYear();
}

export function addressLinesOf(address: UserAddress): string[] {
  const complement = address.complement ? ` - ${address.complement}` : '';
  return [
    `${address.street}, ${address.number}${complement}`,
    `${address.neighborhood}, ${address.city} - ${address.state}`,
  ];
}

export function zipCodeDigitsOf(zipCode: string): string {
  return zipCode.replace(/\D/g, '');
}
