import { useId } from 'react';
import { Controller } from 'react-hook-form';

import { Button } from '@/components/Button/Button';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';
import { Textarea } from '@/components/Textarea/Textarea';
import { TextField } from '@/components/TextField/TextField';

import { type SellerProfileForm, useSellerProfileForm } from '../../hooks/useSellerProfileForm';
import { SELLER_PROFILE_TEXT, storeAddressLabel } from '../../seller-profile.labels';
import { useSellerProfile, useUpdateSellerProfile } from '../../seller-profile.queries';
import type { SellerProfile } from '../../seller-profile.types';
import { LogoUpload } from '../LogoUpload/LogoUpload';
import styles from './EditSellerProfileModal.module.css';

export interface EditSellerProfileModalProps {
  onClose: () => void;
  onSaved: () => void;
}

const MODAL_LOOK = {
  icon: 'addBox',
  size: 'form',
  variant: 'dense',
  title: SELLER_PROFILE_TEXT.title,
  subtitle: SELLER_PROFILE_TEXT.subtitle,
} as const;

type UpdateMutation = ReturnType<typeof useUpdateSellerProfile>;

function storeNameHint({ storeNameEditable, username }: SellerProfile) {
  const address = storeAddressLabel(username);
  return storeNameEditable ? address : `${address} · ${SELLER_PROFILE_TEXT.storeNameLocked}`;
}

function StoreNameField({ form, profile }: { form: SellerProfileForm; profile: SellerProfile }) {
  return (
    <TextField
      label={SELLER_PROFILE_TEXT.storeName}
      plainLabel
      icon="search"
      readOnly={!profile.storeNameEditable}
      endAdornment={
        <span className={styles.verified}>
          <Icon name="checkCircleOutline" size={18} />
        </span>
      }
      hint={storeNameHint(profile)}
      error={form.errors.storeName?.message}
      {...form.register('storeName')}
    />
  );
}

function LogoField({ form }: { form: SellerProfileForm }) {
  return (
    <div className={styles.section}>
      <p className={styles.sectionLabel}>{SELLER_PROFILE_TEXT.logoAndBanner}</p>
      <div className={styles.logoGrid}>
        <Controller
          control={form.control}
          name="avatarUrl"
          render={({ field }) => <LogoUpload value={field.value} onChange={field.onChange} />}
        />
      </div>
    </div>
  );
}

interface ProfileFormProps {
  formId: string;
  profile: SellerProfile;
  update: UpdateMutation;
  onSaved: () => void;
}

function ProfileForm({ formId, profile, update, onSaved }: ProfileFormProps) {
  const form = useSellerProfileForm({
    profile,
    apiError: update.error,
    onSubmit: (input) => update.mutate(input, { onSuccess: onSaved }),
  });
  return (
    <form id={formId} className={styles.form} noValidate onSubmit={form.submit}>
      <StoreNameField form={form} profile={profile} />
      <LogoField form={form} />
      <Textarea
        label={SELLER_PROFILE_TEXT.bio}
        plainLabel
        rows={2}
        error={form.errors.bio?.message}
        {...form.register('bio')}
      />
      <FormError message={form.formError} />
    </form>
  );
}

function ProfileBody(props: Omit<ProfileFormProps, 'profile'>) {
  const profile = useSellerProfile();
  if (profile.isPending) return <LoadingState message={SELLER_PROFILE_TEXT.loading} />;
  if (profile.isError) {
    return (
      <div className={styles.error}>
        <ErrorState title={SELLER_PROFILE_TEXT.loadError} />
        <Button variant="secondary" onClick={() => void profile.refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }
  return <ProfileForm {...props} profile={profile.data} />;
}

function ModalFooter({
  formId,
  isSaving,
  onClose,
}: {
  formId: string;
  isSaving: boolean;
  onClose: () => void;
}) {
  return (
    <div className={styles.actions}>
      <Button variant="secondary" disabled={isSaving} onClick={onClose}>
        {SELLER_PROFILE_TEXT.cancel}
      </Button>
      <Button type="submit" form={formId} disabled={isSaving} aria-busy={isSaving}>
        <Icon name="publish" size={16} />
        {isSaving ? 'Salvando…' : SELLER_PROFILE_TEXT.save}
      </Button>
    </div>
  );
}

export function EditSellerProfileModal({ onClose, onSaved }: EditSellerProfileModalProps) {
  const formId = useId();
  const update = useUpdateSellerProfile();
  return (
    <Modal
      open
      {...MODAL_LOOK}
      dismissible={!update.isPending}
      onClose={onClose}
      footer={<ModalFooter formId={formId} isSaving={update.isPending} onClose={onClose} />}
    >
      <ProfileBody formId={formId} update={update} onSaved={onSaved} />
    </Modal>
  );
}
