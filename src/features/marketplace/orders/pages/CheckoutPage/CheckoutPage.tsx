import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { toApiError } from '@/lib/api-error';
import { listingDetailPathFor } from '@/routes/paths';

import { checkoutTexts as texts } from '../../checkout.labels';
import { useCreateAddress } from '../../checkout.queries';
import type { Checkout, NewAddress } from '../../checkout.types';
import { AddressFormModal } from '../../components/AddressFormModal/AddressFormModal';
import { AddressSelector } from '../../components/AddressSelector/AddressSelector';
import { BuyerCpfField } from '../../components/BuyerCpfField/BuyerCpfField';
import { CheckoutBlock } from '../../components/CheckoutBlock/CheckoutBlock';
import { OrderSummary } from '../../components/OrderSummary/OrderSummary';
import { ShippingOptions } from '../../components/ShippingOptions/ShippingOptions';
import { useCheckoutPage } from '../../hooks/useCheckoutPage';
import styles from './CheckoutPage.module.css';

type CheckoutState = ReturnType<typeof useCheckoutPage>;

const UNAVAILABLE_CODES: ReadonlySet<string> = new Set(['LISTING_UNAVAILABLE', 'OWN_LISTING']);

/** Anúncio esgotado, pausado, do próprio comprador ou que não existe; o resto é erro de carga. */
function isUnavailable(error: unknown): boolean {
  const apiError = toApiError(error);
  return apiError.status === 404 || UNAVAILABLE_CODES.has(apiError.code);
}

function CheckoutHeader() {
  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>{texts.eyebrow}</p>
      <h1 className={styles.title}>{texts.title}</h1>
      <p className={styles.intro}>{texts.intro}</p>
    </header>
  );
}

function Unavailable({ listingId }: { listingId: string }) {
  return (
    <EmptyState title={texts.unavailable} message={texts.unavailableHint}>
      <Link to={listingDetailPathFor(listingId)}>{texts.backToListing}</Link>
    </EmptyState>
  );
}

function AddressBlock({
  checkout,
  state,
  onAdd,
}: {
  checkout: Checkout;
  state: CheckoutState;
  onAdd: () => void;
}) {
  return (
    <CheckoutBlock title={`1. ${texts.address}`}>
      <AddressSelector
        addresses={checkout.addresses}
        selectedId={state.selection.selectedAddressId}
        onSelect={state.selection.selectAddress}
        onAdd={onAdd}
      />
    </CheckoutBlock>
  );
}

function ShippingBlock({ checkout, state }: { checkout: Checkout; state: CheckoutState }) {
  const address = checkout.addresses.find(({ id }) => id === state.selection.selectedAddressId);
  const number = checkout.cpfRequired ? 3 : 2;
  return (
    <CheckoutBlock title={`${number}. ${texts.shipping}`}>
      <ShippingOptions
        quotes={{
          isLoading: state.quotes.isFetching,
          error: state.quotes.error,
          options: state.quotes.data,
        }}
        zipCode={address?.zipCode ?? null}
        selectedId={state.selection.serviceId}
        onSelect={state.selection.setServiceId}
      />
    </CheckoutBlock>
  );
}

function CpfBlock({ state }: { state: CheckoutState }) {
  return (
    <CheckoutBlock title={`2. ${texts.cpf}`} hint={texts.cpfHint}>
      <BuyerCpfField
        value={state.cpf.cpf}
        error={state.cpf.cpfError}
        onChange={state.cpf.changeCpf}
      />
    </CheckoutBlock>
  );
}

function useAddressModal(listingId: string, onCreated: (addressId: string) => void) {
  const [open, setOpen] = useState(false);
  const creation = useCreateAddress(listingId);
  const close = () => {
    setOpen(false);
    creation.reset();
  };
  const submit = (address: NewAddress) =>
    creation.mutate(address, {
      onSuccess: (created) => {
        close();
        onCreated(created.id);
      },
    });
  return {
    open,
    show: () => setOpen(true),
    close,
    submit,
    isSubmitting: creation.isPending,
    apiError: creation.error,
  };
}

function CheckoutForm({ checkout, state }: { checkout: Checkout; state: CheckoutState }) {
  const modal = useAddressModal(checkout.listing.id, state.selection.selectAddress);
  return (
    <div className={styles.form}>
      <AddressBlock checkout={checkout} state={state} onAdd={modal.show} />
      {checkout.cpfRequired && <CpfBlock state={state} />}
      <ShippingBlock checkout={checkout} state={state} />
      <AddressFormModal
        open={modal.open}
        onClose={modal.close}
        onSubmit={modal.submit}
        isSubmitting={modal.isSubmitting}
        apiError={modal.apiError}
      />
    </div>
  );
}

function CheckoutContent({ checkout, state }: { checkout: Checkout; state: CheckoutState }) {
  const blocked = state.selection.selectedAddressId === null || Boolean(state.quotes.error);
  return (
    <div className={styles.page}>
      <CheckoutHeader />
      <div className={styles.columns}>
        <CheckoutForm checkout={checkout} state={state} />
        <OrderSummary
          listing={checkout.listing}
          shipping={state.shipping}
          canPay={state.shipping !== null}
          isPaying={state.placement.isPending}
          blocked={blocked}
          error={state.placement.error}
          onPay={state.pay}
        />
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const { id = '' } = useParams();
  const state = useCheckoutPage(id);
  const { data, isPending, error } = state.checkoutQuery;

  if (isPending) return <LoadingState message={texts.loading} />;
  if (data) return <CheckoutContent checkout={data} state={state} />;
  if (isUnavailable(error)) return <Unavailable listingId={id} />;
  return <ErrorState message={texts.loadError} />;
}
