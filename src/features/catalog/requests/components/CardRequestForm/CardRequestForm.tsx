import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { Select } from '@/components/Select/Select';
import { TextField } from '@/components/TextField/TextField';
import { paths } from '@/routes/paths';

import { LOOSE_CARD } from '../../card-request.schemas';
import { albumOptionLabel } from '../../customer-requests.format';
import { cardRequestLabels as labels, requestPageLabels } from '../../customer-requests.labels';
import type { CardRequestOptions, NamedOption } from '../../customer-requests.types';
import type { CardRequestForm as CardRequestFormApi } from '../../hooks/useCardRequestForm';
import { FranchisePicker } from '../FranchisePicker/FranchisePicker';
import { RequestPhotoField } from '../RequestPhotoField/RequestPhotoField';
import { FieldHeading, RequestSection } from '../RequestSection/RequestSection';
import styles from './CardRequestForm.module.css';

interface CardRequestFormProps {
  form: CardRequestFormApi;
  options: CardRequestOptions;
  isSubmitting: boolean;
  errorMessage?: string;
}

type FormProps = Pick<CardRequestFormProps, 'form' | 'options'>;

const toSelectOptions = (items: NamedOption[]) =>
  items.map(({ id, name }) => ({ value: id, label: name }));

const albumOptions = (options: CardRequestOptions) => [
  { value: LOOSE_CARD, label: labels.looseCard },
  ...options.albums.map((album) => ({ value: album.id, label: albumOptionLabel(album) })),
];

function Labeled({
  label,
  aside,
  children,
}: {
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <FieldHeading label={label} aside={aside} />
      {children}
    </div>
  );
}

function NameField({ form }: Pick<FormProps, 'form'>) {
  return (
    <Labeled label={labels.name} aside={labels.nameHint}>
      <TextField
        label={labels.name}
        hideLabel
        className={styles.input}
        endAdornment={<Icon name="badge" size={20} />}
        error={form.errors.name?.message}
        {...form.register('name')}
      />
    </Labeled>
  );
}

function NumberField({ form }: Pick<FormProps, 'form'>) {
  return (
    <Labeled label={labels.number}>
      <TextField
        label={labels.number}
        hideLabel
        className={styles.input}
        endAdornment={<span className={styles.hash}>#</span>}
        error={form.errors.number?.message}
        {...form.register('number')}
      />
    </Labeled>
  );
}

function YearField({ form }: Pick<FormProps, 'form'>) {
  return (
    <Labeled label={labels.releaseYear}>
      <TextField
        label={labels.releaseYear}
        hideLabel
        className={styles.input}
        inputMode="numeric"
        maxLength={4}
        endAdornment={<Icon name="calendar" size={20} />}
        error={form.errors.releaseYear?.message}
        {...form.register('releaseYear')}
      />
    </Labeled>
  );
}

function SuggestAlbumLink() {
  return (
    <Link to={paths.albumRequest} className={styles.suggest}>
      <Icon name="addBox" size={14} />
      {labels.suggestAlbum}
    </Link>
  );
}

function AlbumField({ form, options }: FormProps) {
  return (
    <Labeled label={labels.album} aside={<SuggestAlbumLink />}>
      <Select
        label={labels.album}
        hideLabel
        className={styles.input}
        placeholder={labels.albumPlaceholder}
        options={albumOptions(options)}
        error={form.errors.albumId?.message}
        {...form.registerAlbum()}
      />
    </Labeled>
  );
}

function FranchiseField({ form, options }: FormProps) {
  return (
    <FranchisePicker
      label={labels.franchise}
      categories={options.categories}
      value={form.values.categoryId ?? ''}
      locked={form.lockedFranchise}
      onChoose={form.chooseFranchise}
      error={form.errors.categoryId?.message}
    />
  );
}

interface ReferenceSelectProps {
  form: CardRequestFormApi;
  field: 'rarityId' | 'languageId';
  label: string;
  placeholder: string;
  items: NamedOption[];
  trailingIcon?: IconName;
}

function ReferenceSelect({ form, field, label, items, ...select }: ReferenceSelectProps) {
  return (
    <Labeled label={label}>
      <Select
        label={label}
        hideLabel
        className={styles.input}
        options={toSelectOptions(items)}
        {...select}
        error={form.errors[field]?.message}
        {...form.register(field)}
      />
    </Labeled>
  );
}

function RarityAndLanguage({ form, options }: FormProps) {
  return (
    <div className={styles.row}>
      <ReferenceSelect
        form={form}
        field="rarityId"
        label={labels.rarity}
        placeholder={labels.rarityPlaceholder}
        items={options.rarities}
      />
      <ReferenceSelect
        form={form}
        field="languageId"
        label={labels.language}
        placeholder={labels.languagePlaceholder}
        items={options.languages}
        trailingIcon="language"
      />
    </div>
  );
}

function IdentificationSection({ form, options }: FormProps) {
  return (
    <RequestSection
      step="01"
      title={labels.identificationTitle}
      subtitle={labels.identificationSubtitle}
      badge={labels.required}
    >
      <NameField form={form} />
      <div className={styles.row}>
        <NumberField form={form} />
        <YearField form={form} />
      </div>
      <AlbumField form={form} options={options} />
      <FranchiseField form={form} options={options} />
      <RarityAndLanguage form={form} options={options} />
    </RequestSection>
  );
}

function PhotoTip() {
  return (
    <div className={styles.tip}>
      <Icon name="lightbulbOutline" size={22} />
      <p>
        <strong>{labels.tipTitle}</strong>
        {labels.tip}
      </p>
    </div>
  );
}

function PhotosSection({ form }: Pick<FormProps, 'form'>) {
  return (
    <RequestSection step="02" title={labels.photosTitle} subtitle={labels.photosSubtitle}>
      <PhotoTip />
      <div className={styles.row}>
        <RequestPhotoField
          label={labels.front}
          side="foto da frente"
          required
          value={form.values.frontImageUrl ?? ''}
          onChange={(url) => form.setPhoto('frontImageUrl', url)}
          error={form.errors.frontImageUrl?.message}
        />
        <RequestPhotoField
          label={labels.back}
          side="foto do verso"
          optionalLabel={labels.optional}
          value={form.values.backImageUrl ?? ''}
          onChange={(url) => form.setPhoto('backImageUrl', url)}
        />
      </div>
    </RequestSection>
  );
}

/** Formulário "Solicitar cadastro da carta" (CCD023, R4–R6, R10, R12; frame 1160-24389). */
export function CardRequestForm({
  form,
  options,
  isSubmitting,
  errorMessage,
}: CardRequestFormProps) {
  return (
    <form className={styles.form} noValidate onSubmit={form.submit}>
      <IdentificationSection form={form} options={options} />
      <PhotosSection form={form} />
      <div className={styles.submitBar}>
        <FormError message={errorMessage} />
        <Button type="submit" className={styles.submit} disabled={isSubmitting}>
          <Icon name="send" size={20} />
          {isSubmitting ? requestPageLabels.submitting : requestPageLabels.submit}
        </Button>
      </div>
    </form>
  );
}
