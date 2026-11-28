import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { listingDetailPathFor } from '@/routes/paths';

import { checkoutTexts as texts } from '../../checkout.labels';
import type { Address, Checkout } from '../../checkout.types';
import { AddressFormModal } from '../../components/AddressFormModal/AddressFormModal';
import { AddressSelector } from '../../components/AddressSelector/AddressSelector';
import { BuyerCpfField } from '../../components/BuyerCpfField/BuyerCpfField';
import { CheckoutBlock } from '../../components/CheckoutBlock/CheckoutBlock';
import { OrderSummary } from '../../components/OrderSummary/OrderSummary';
import { ShippingOptions } from '../../components/ShippingOptions/ShippingOptions';
import { useCheckoutPage } from '../../hooks/useCheckoutPage';
import styles from './CheckoutPage.module.css';

type CheckoutState = ReturnType<typeof useCheckoutPage>;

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
    <EmptyState title={texts.unavailable} message={texts.chooseAddress}>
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

function useAddressModal(state: CheckoutState) {
  const [open, setOpen] = useState(false);
  const onCreated = (address: Address) => {
    setOpen(false);
    state.selection.selectAddress(address.id);
  };
  return { open, show: () => setOpen(true), close: () => setOpen(false), onCreated };
}

function CheckoutForm({ checkout, state }: { checkout: Checkout; state: CheckoutState }) {
  const modal = useAddressModal(state);
  return (
    <div className={styles.form}>
      <AddressBlock checkout={checkout} state={state} onAdd={modal.show} />
      {checkout.cpfRequired && <CpfBlock state={state} />}
      <ShippingBlock checkout={checkout} state={state} />
      <AddressFormModal
        open={modal.open}
        listingId={checkout.listing.id}
        onClose={modal.close}
        onCreated={modal.onCreated}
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
  const { data, isPending } = state.checkoutQuery;

  if (isPending) return <LoadingState message="Carregando checkout…" />;
  if (!data) return <Unavailable listingId={id} />;
  return <CheckoutContent checkout={data} state={state} />;
}
