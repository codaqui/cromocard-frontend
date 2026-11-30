import type { Address, Checkout, OrderResult, ShippingOption } from '../checkout.types';

export const LISTING_ID = '0199a000-0000-7000-8000-000000000020';
export const ORDER_ID = '0199a000-0000-7000-8000-000000000030';

export const home: Address = {
  id: 'casa',
  label: 'Apartamento Bela Vista',
  zipCode: '01310-200',
  street: 'Av. Paulista',
  number: '1800',
  complement: 'Apto 142',
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  isPrimary: true,
};

export const farm: Address = {
  ...home,
  id: 'sitio',
  label: 'Sítio',
  zipCode: '69900-000',
  complement: null,
  isPrimary: false,
};

export const checkout: Checkout = {
  listing: {
    id: LISTING_ID,
    price: '1750.00',
    card: {
      id: 'card',
      name: 'Lionel Messi',
      number: '10',
      frontImageUrl: null,
      albumTitle: 'Copa do Mundo 2026',
    },
    condition: { name: 'Bom' },
    seller: {
      id: 'seller',
      username: 'tiago_trocas',
      location: { city: 'São Paulo', state: 'SP' },
    },
  },
  addresses: [home, farm],
  defaultAddressId: 'casa',
  cpfRequired: true,
};

export const options: ShippingOption[] = [
  { serviceId: '3', carrier: 'Jadlog', service: '.Package', price: '19.80', deliveryDays: 5 },
  { serviceId: '1', carrier: 'Correios', service: 'PAC', price: '22.90', deliveryDays: 6 },
  { serviceId: '2', carrier: 'Correios', service: 'SEDEX', price: '38.40', deliveryDays: 2 },
];

export const order = (status: OrderResult['status']): OrderResult => ({
  id: ORDER_ID,
  code: 1,
  status,
  cardName: 'Lionel Messi',
  totalAmount: '1788.40',
  cancelReason: status === 'CANCELED' ? 'pagamento não concluído' : null,
  listingId: LISTING_ID,
});
