import { Button } from '@/components/Button/Button';
import { Checkbox } from '@/components/Checkbox/Checkbox';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';
import { Select } from '@/components/Select/Select';
import { TextField } from '@/components/TextField/TextField';

import {
  type AddressDialogFormOptions,
  useAddressDialogForm,
} from '../../hooks/useAddressDialogForm';
import { addressFormTexts as texts, addressListTexts, stateOptions } from '../../profile.labels';
import type { AddressFormValues } from '../../profile.schemas';
import styles from './AddressFormDialog.module.css';

const FORM_ID = 'endereco-do-perfil';

interface AddressFormDialogProps extends AddressDialogFormOptions {
  isSubmitting: boolean;
  onRemove: () => void;
  onClose: () => void;
}

type FormApi = ReturnType<typeof useAddressDialogForm>;

function fieldOf(form: FormApi, name: keyof AddressFormValues) {
  return { ...form.register(name), error: form.errors[name]?.message };
}

function ZipCodeRow({ form }: { form: FormApi }) {
  const { zipCode } = form;
  return (
    <div className={styles.zipCodeBox}>
      <div className={styles.zipCodeRow}>
        <TextField
          label={texts.zipCode}
          labelAside={texts.zipCodeHint}
          icon="location"
          inputMode="numeric"
          placeholder="00000-000"
          {...fieldOf(form, 'zipCode')}
        />
        <Button variant="secondary" disabled={zipCode.isSearching} onClick={zipCode.search}>
          <Icon name="search" size={16} />
          {texts.searchZipCode}
        </Button>
      </div>
      <p className={styles.notice} role="status">
        {zipCode.notice}
      </p>
    </div>
  );
}

function AddressFields({ form }: { form: FormApi }) {
  return (
    <div className={styles.grid}>
      <div className={styles.street}>
        <TextField label={texts.street} {...fieldOf(form, 'street')} />
      </div>
      <div className={styles.number}>
        <TextField label={texts.number} {...fieldOf(form, 'number')} />
      </div>
      <div className={styles.half}>
        <TextField label={texts.complement} {...fieldOf(form, 'complement')} />
      </div>
      <div className={styles.half}>
        <TextField label={texts.neighborhood} {...fieldOf(form, 'neighborhood')} />
      </div>
      <div className={styles.city}>
        <TextField label={texts.city} {...fieldOf(form, 'city')} />
      </div>
      <StateField form={form} />
      <LabelField form={form} />
    </div>
  );
}

function StateField({ form }: { form: FormApi }) {
  return (
    <div className={styles.state}>
      <Select
        label={texts.state}
        options={stateOptions}
        placeholder={texts.statePlaceholder}
        {...fieldOf(form, 'state')}
      />
    </div>
  );
}

function LabelField({ form }: { form: FormApi }) {
  return (
    <div className={styles.wide}>
      <TextField
        label={texts.label}
        placeholder={texts.labelPlaceholder}
        {...fieldOf(form, 'label')}
      />
    </div>
  );
}

function PrimaryOption({ form, locked }: { form: FormApi; locked: boolean }) {
  return (
    <div className={styles.primaryBox}>
      <Checkbox
        label={texts.primary}
        hint={texts.primaryHint}
        disabled={locked}
        {...form.register('isPrimary')}
      />
    </div>
  );
}

function AddressForm(props: AddressFormDialogProps) {
  const form = useAddressDialogForm(props);
  return (
    <form id={FORM_ID} className={styles.form} noValidate onSubmit={form.submit}>
      <ZipCodeRow form={form} />
      <AddressFields form={form} />
      <PrimaryOption form={form} locked={Boolean(props.address?.isPrimary)} />
      <FormError message={form.formError} />
    </form>
  );
}

function RemoveThis({ props }: { props: AddressFormDialogProps }) {
  const isPrimary = Boolean(props.address?.isPrimary);
  return (
    <div className={styles.removeArea}>
      <button type="button" className={styles.remove} disabled={isPrimary} onClick={props.onRemove}>
        <Icon name="delete" size={16} />
        {texts.removeThis}
      </button>
      {isPrimary && <p className={styles.removeHint}>{addressListTexts.primaryLocked}</p>}
    </div>
  );
}

function DialogFooter({ props }: { props: AddressFormDialogProps }) {
  return (
    <div className={styles.footer}>
      {props.address && <RemoveThis props={props} />}
      <Button variant="secondary" onClick={props.onClose}>
        {texts.cancel}
      </Button>
      <Button type="submit" form={FORM_ID} disabled={props.isSubmitting}>
        <Icon name="check" size={16} />
        {props.address ? texts.saveEdit : texts.saveNew}
      </Button>
    </div>
  );
}

export function AddressFormDialog(props: AddressFormDialogProps) {
  const isEditing = Boolean(props.address);
  return (
    <Modal
      open
      size="form"
      icon="localShipping"
      title={isEditing ? texts.editTitle : texts.newTitle}
      subtitle={isEditing ? texts.editSubtitle : undefined}
      onClose={props.onClose}
      footer={<DialogFooter props={props} />}
    >
      <AddressForm {...props} />
    </Modal>
  );
}
