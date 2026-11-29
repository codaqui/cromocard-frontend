import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';
import { TextField } from '@/components/TextField/TextField';

import { addressFormTexts as texts } from '../../checkout.labels';
import { useCreateAddress } from '../../checkout.queries';
import type { AddressFormValues } from '../../checkout.schemas';
import type { Address } from '../../checkout.types';
import { useAddressForm } from '../../hooks/useAddressForm';
import styles from './AddressFormModal.module.css';

const FORM_ID = 'novo-endereco';

interface AddressFormModalProps {
  open: boolean;
  listingId: string;
  onClose: () => void;
  onCreated: (address: Address) => void;
}

type FormApi = ReturnType<typeof useAddressForm>;

function AddressFields({ register, errors }: Pick<FormApi, 'register' | 'errors'>) {
  const field = (name: keyof AddressFormValues) => ({
    ...register(name),
    error: errors[name]?.message,
  });
  return (
    <div className={styles.grid}>
      <div className={styles.wide}>
        <TextField label={texts.label} placeholder={texts.labelPlaceholder} {...field('label')} />
      </div>
      <TextField
        label={texts.zipCode}
        inputMode="numeric"
        placeholder="00000-000"
        {...field('zipCode')}
      />
      <TextField label={texts.street} {...field('street')} />
      <TextField label={texts.number} {...field('number')} />
      <TextField label={texts.complement} {...field('complement')} />
      <TextField label={texts.neighborhood} {...field('neighborhood')} />
      <TextField label={texts.city} {...field('city')} />
      <TextField label={texts.state} maxLength={2} {...field('state')} />
    </div>
  );
}

function AddressForm({
  listingId,
  onCreated,
}: Pick<AddressFormModalProps, 'listingId' | 'onCreated'>) {
  const creation = useCreateAddress(listingId);
  const form = useAddressForm((address) => creation.mutate(address, { onSuccess: onCreated }));
  return (
    <form id={FORM_ID} noValidate onSubmit={form.submit}>
      <AddressFields register={form.register} errors={form.errors} />
      {creation.isError && <FormError message={texts.error} />}
    </form>
  );
}

export function AddressFormModal({ open, listingId, onClose, onCreated }: AddressFormModalProps) {
  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>
        {texts.cancel}
      </Button>
      <Button type="submit" form={FORM_ID}>
        {texts.save}
      </Button>
    </>
  );
  return (
    <Modal open={open} title={texts.title} onClose={onClose} footer={footer}>
      {open && <AddressForm listingId={listingId} onCreated={onCreated} />}
    </Modal>
  );
}
