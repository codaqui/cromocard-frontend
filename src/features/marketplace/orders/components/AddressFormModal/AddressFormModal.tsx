import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';
import { TextField } from '@/components/TextField/TextField';
import type { ApiError } from '@/lib/api-error';

import { addressFormTexts as texts } from '../../checkout.labels';
import type { AddressFormValues } from '../../checkout.schemas';
import type { NewAddress } from '../../checkout.types';
import { useAddressForm } from '../../hooks/useAddressForm';
import styles from './AddressFormModal.module.css';

const FORM_ID = 'novo-endereco';

interface AddressFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (address: NewAddress) => void;
  isSubmitting: boolean;
  apiError: ApiError | null;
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

function AddressForm({ onSubmit, apiError }: Pick<AddressFormModalProps, 'onSubmit' | 'apiError'>) {
  const form = useAddressForm(onSubmit, apiError);
  return (
    <form id={FORM_ID} noValidate onSubmit={form.submit}>
      <AddressFields register={form.register} errors={form.errors} />
      {form.formError && <FormError message={texts.error} />}
    </form>
  );
}

export function AddressFormModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  apiError,
}: AddressFormModalProps) {
  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>
        {texts.cancel}
      </Button>
      <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
        {texts.save}
      </Button>
    </>
  );
  return (
    <Modal open={open} title={texts.title} onClose={onClose} footer={footer}>
      {open && <AddressForm onSubmit={onSubmit} apiError={apiError} />}
    </Modal>
  );
}
