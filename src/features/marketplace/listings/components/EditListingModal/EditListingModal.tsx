import { useId } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import { Button } from '@/components/Button/Button';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';
import { Textarea } from '@/components/Textarea/Textarea';
import { TextField } from '@/components/TextField/TextField';

import { useConditionOptions } from '../../hooks/useConditionOptions';
import { type EditListingForm, useEditListingForm } from '../../hooks/useEditListingForm';
import { lastEditLabelOf } from '../../listings.labels';
import { useSellerListingDetail, useUpdateListing } from '../../listings.queries';
import type { SellerListingDetail } from '../../listings.types';
import { ConditionChips } from '../ConditionChips/ConditionChips';
import { ListingFeeSummary } from '../ListingFeeSummary/ListingFeeSummary';
import { ListingPhotosField } from '../ListingPhotosField/ListingPhotosField';
import styles from './EditListingModal.module.css';

export interface EditListingModalProps {
  listingId: string;
  focusQuantity: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const MODAL_LOOK = {
  icon: 'addBox',
  size: 'form',
  variant: 'dense',
  title: 'Editar Anúncio',
  subtitle:
    'Atualize preço, fotos, estado e descrição. As alterações aparecem no marketplace na hora.',
} as const;

function CatalogCard({ listing }: { listing: SellerListingDetail }) {
  const { name, album } = listing.card;
  return (
    <TextField
      label="Carta do catálogo"
      plainLabel
      icon="search"
      value={album ? `${name} - ${album.title}` : name}
      endAdornment={
        <span className={styles.verified}>
          <Icon name="checkCircleOutline" size={18} />
        </span>
      }
      readOnly
      hint={album ? `Identificada no catálogo oficial • ${album.title}` : undefined}
    />
  );
}

function PhotosField({ form }: { form: EditListingForm }) {
  return (
    <Controller
      control={form.control}
      name="photoUrls"
      render={({ field }) => (
        <ListingPhotosField
          value={field.value}
          currentPhotos={form.currentPhotos}
          keptPhotos={form.keptPhotos}
          onChange={field.onChange}
        />
      )}
    />
  );
}

function ConditionField({ form }: { form: EditListingForm }) {
  const conditions = useConditionOptions();
  return (
    <Controller
      control={form.control}
      name="conditionId"
      render={({ field, fieldState }) => (
        <ConditionChips
          options={conditions}
          value={field.value}
          onChange={field.onChange}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

function PriceAndQuantity({ form }: { form: EditListingForm }) {
  const price = useWatch({ control: form.control, name: 'price' });
  return (
    <div className={styles.grid}>
      <div className={styles.priceColumn}>
        <TextField
          label="Preço de Venda (R$)"
          plainLabel
          inputMode="decimal"
          prefixText="R$"
          error={form.errors.price?.message}
          {...form.register('price')}
        />
        <ListingFeeSummary price={price} />
      </div>
      <TextField
        label="Quantidade Disponível"
        plainLabel
        inputMode="numeric"
        error={form.errors.availableQuantity?.message}
        {...form.register('availableQuantity')}
      />
    </div>
  );
}

interface EditFooterProps {
  formId: string;
  updatedAt?: string;
  isSaving: boolean;
  onClose: () => void;
}

function EditFooter({ formId, updatedAt, isSaving, onClose }: EditFooterProps) {
  return (
    <div className={styles.footer}>
      <span className={styles.lastEdit}>
        {updatedAt && (
          <>
            <Icon name="shield" size={14} />
            {lastEditLabelOf(updatedAt)}
          </>
        )}
      </span>
      <div className={styles.actions}>
        <Button variant="secondary" disabled={isSaving} onClick={onClose}>
          Descartar
        </Button>
        <Button type="submit" form={formId} disabled={!updatedAt || isSaving} aria-busy={isSaving}>
          {!isSaving && <Icon name="publish" size={16} />}
          {isSaving ? 'Salvando…' : 'Salvar Alterações'}
        </Button>
      </div>
    </div>
  );
}

interface EditFormProps extends Omit<EditListingModalProps, 'listingId' | 'onSaved'> {
  formId: string;
  listing: SellerListingDetail;
  update: ReturnType<typeof useUpdateListing>;
  onSaved: () => void;
}

function EditForm({ formId, listing, update, focusQuantity, onSaved }: EditFormProps) {
  const form = useEditListingForm({
    listing,
    focusQuantity,
    apiError: update.error,
    onSubmit: (input) => update.mutate(input, { onSuccess: onSaved }),
  });
  return (
    <form id={formId} className={styles.form} noValidate onSubmit={form.submit}>
      <CatalogCard listing={listing} />
      <PhotosField form={form} />
      <ConditionField form={form} />
      <PriceAndQuantity form={form} />
      <Textarea
        label="Descrição do Anúncio"
        plainLabel
        rows={2}
        error={form.errors.description?.message}
        {...form.register('description')}
      />
      <FormError message={form.formError} />
    </form>
  );
}

type ListingDetailQuery = ReturnType<typeof useSellerListingDetail>;

function DetailError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.error}>
      <ErrorState title="Não foi possível carregar o anúncio" />
      <Button variant="secondary" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}

function EditBody({
  detail,
  ...props
}: Omit<EditFormProps, 'listing'> & { detail: ListingDetailQuery }) {
  if (detail.isPending) return <LoadingState message="Carregando o anúncio…" />;
  if (detail.isError) return <DetailError onRetry={() => void detail.refetch()} />;
  return <EditForm {...props} listing={detail.data} />;
}

export function EditListingModal(props: EditListingModalProps) {
  const formId = useId();
  const update = useUpdateListing(props.listingId);
  const detail = useSellerListingDetail(props.listingId);
  return (
    <Modal
      open
      {...MODAL_LOOK}
      dismissible={!update.isPending}
      onClose={props.onClose}
      footer={
        <EditFooter
          formId={formId}
          updatedAt={detail.data?.updatedAt}
          isSaving={update.isPending}
          onClose={props.onClose}
        />
      }
    >
      <EditBody {...props} detail={detail} formId={formId} update={update} />
    </Modal>
  );
}
