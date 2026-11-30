import { useState } from 'react';
import { useNavigate } from 'react-router';

import { toApiError } from '@/lib/api-error';
import { listingDetailPathFor } from '@/routes/paths';

import { LISTING_NOTICE_STATE } from '../../listings/listing-detail.format';

import { checkoutTexts } from '../checkout.labels';
import { useCheckout, usePlaceOrder, useShippingQuotes } from '../checkout.queries';
import { cpfErrorOf } from '../checkout.schemas';
import type { Checkout, PlacedOrder } from '../checkout.types';

function useSelection(checkout: Checkout | undefined) {
  const [addressId, setAddressId] = useState<string | null>(null);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const selectedAddressId = addressId ?? checkout?.defaultAddressId ?? null;
  const selectAddress = (id: string) => {
    setAddressId(id);
    setServiceId(null);
  };
  return { selectedAddressId, selectAddress, serviceId, setServiceId };
}

function useCpf(required: boolean) {
  const [cpf, setCpf] = useState('');
  const [cpfError, setCpfError] = useState<string | null>(null);
  const validate = () => {
    const error = required ? cpfErrorOf(cpf) : null;
    setCpfError(error);
    return error === null;
  };
  return { cpf, cpfError, setCpfError, validate, changeCpf: setCpf };
}

export function useCheckoutPage(listingId: string) {
  const checkoutQuery = useCheckout(listingId);
  const selection = useSelection(checkoutQuery.data);
  const quotes = useShippingQuotes(listingId, selection.selectedAddressId);
  const cpf = useCpf(checkoutQuery.data?.cpfRequired ?? false);
  const placement = usePlaceOrderFlow(listingId, cpf.setCpfError);
  const shipping = quotes.data?.find((option) => option.serviceId === selection.serviceId) ?? null;

  const pay = () => {
    const addressId = selection.selectedAddressId;
    if (!addressId || !shipping || !cpf.validate()) return;
    const cpfField = checkoutQuery.data?.cpfRequired ? { cpf: cpf.cpf } : {};
    placement.place({ listingId, addressId, shippingServiceId: shipping.serviceId, ...cpfField });
  };

  return { checkoutQuery, selection, quotes, cpf, shipping, pay, placement };
}

const CPF_TAKEN = 'CPF_TAKEN';

function usePlaceOrderFlow(listingId: string, setCpfError: (message: string | null) => void) {
  const navigate = useNavigate();
  const mutation = usePlaceOrder();
  const [error, setError] = useState<string | null>(null);

  const onFailure = (failure: unknown) => {
    const apiError = toApiError(failure);
    if (apiError.code === CPF_TAKEN) return setCpfError(checkoutTexts.cpfTaken);
    const cpfDetail = apiError.details?.find(({ field }) => field === 'cpf');
    if (cpfDetail) return setCpfError(cpfDetail.message);
    if (apiError.code === 'LISTING_UNAVAILABLE') {
      return void navigate(listingDetailPathFor(listingId), {
        state: { [LISTING_NOTICE_STATE]: checkoutTexts.unavailable },
      });
    }
    return setError(checkoutTexts.genericError);
  };

  const place = (body: Parameters<typeof mutation.mutate>[0]) => {
    setError(null);
    mutation.mutate(body, { onSuccess: redirectToPayment, onError: onFailure });
  };

  return { place, isPending: mutation.isPending || mutation.isSuccess, error };
}

function redirectToPayment({ checkoutUrl }: PlacedOrder): void {
  window.location.assign(checkoutUrl);
}
