import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { Select } from '@/components/Select/Select';
import { TextField } from '@/components/TextField/TextField';
import { paths } from '@/routes/paths';

import { LOOSE_CARD } from '../../card-request.schemas';
import { albumOptionLabel } from '../../customer-requests.format';
import { cardRequestLabels as labels, requestPageLabels } from '../../customer-requests.labels';
import type { RequestOptions, NamedOption } from '../../customer-requests.types';
import type { CardRequestForm as CardRequestFormApi } from '../../hooks/useCardRequestForm';
import { FranchisePicker } from '../FranchisePicker/FranchisePicker';
import {
  HashAdornment,
  RequestField,
  RequestFormShell,
  RequestRow,
  RequestTip,
} from '../RequestForm/RequestForm';
import { requestInputClassName } from '../RequestForm/request-input';
import { RequestPhotoField } from '../RequestPhotoField/RequestPhotoField';
import { RequestSection } from '../RequestSection/RequestSection';
import styles from './CardRequestForm.module.css';

interface CardRequestFormProps {
  form: CardRequestFormApi;
  options: RequestOptions;
  isSubmitting: boolean;
  errorMessage?: string;
}

type FormProps = Pick<CardRequestFormProps, 'form' | 'options'>;

const toSelectOptions = (items: NamedOption[]) =>
  items.map(({ id, name }) => ({ value: id, label: name }));

const albumOptions = (options: RequestOptions) => [
  { value: LOOSE_CARD, label: labels.looseCard },
  ...options.albums.map((album) => ({ value: album.id, label: albumOptionLabel(album) })),
];

function NameField({ form }: Pick<FormProps, 'form'>) {
  return (
    <RequestField label={labels.name} aside={requestPageLabels.nameHint}>
      <TextField
        label={labels.name}
        hideLabel
        className={requestInputClassName}
        endAdornment={<Icon name="badge" size={20} />}
        error={form.errors.name?.message}
        {...form.register('name')}
      />
    </RequestField>
  );
}

function NumberField({ form }: Pick<FormProps, 'form'>) {
  return (
    <RequestField label={labels.number}>
      <TextField
        label={labels.number}
        hideLabel
        className={requestInputClassName}
        endAdornment={<HashAdornment />}
        error={form.errors.number?.message}
        {...form.register('number')}
      />
    </RequestField>
  );
}

function YearField({ form }: Pick<FormProps, 'form'>) {
  return (
    <RequestField label={labels.releaseYear}>
      <TextField
        label={labels.releaseYear}
        hideLabel
        className={requestInputClassName}
        inputMode="numeric"
        maxLength={4}
        endAdornment={<Icon name="calendar" size={20} />}
        error={form.errors.releaseYear?.message}
        {...form.register('releaseYear')}
      />
    </RequestField>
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
    <RequestField label={labels.album} aside={<SuggestAlbumLink />}>
      <Select
        label={labels.album}
        hideLabel
        className={requestInputClassName}
        placeholder={labels.albumPlaceholder}
        options={albumOptions(options)}
        error={form.errors.albumId?.message}
        {...form.registerAlbum()}
      />
    </RequestField>
  );
}

function FranchiseField({ form, options }: FormProps) {
  return (
    <FranchisePicker
      label={requestPageLabels.franchise}
      categories={options.categories}
      value={form.values.categoryId}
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
    <RequestField label={label}>
      <Select
        label={label}
        hideLabel
        className={requestInputClassName}
        options={toSelectOptions(items)}
        {...select}
        error={form.errors[field]?.message}
        {...form.register(field)}
      />
    </RequestField>
  );
}

function RarityAndLanguage({ form, options }: FormProps) {
  return (
    <RequestRow>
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
    </RequestRow>
  );
}

function IdentificationSection({ form, options }: FormProps) {
  return (
    <RequestSection
      step="01"
      title={labels.identificationTitle}
      subtitle={labels.identificationSubtitle}
      badge={requestPageLabels.required}
    >
      <NameField form={form} />
      <RequestRow>
        <NumberField form={form} />
        <YearField form={form} />
      </RequestRow>
      <AlbumField form={form} options={options} />
      <FranchiseField form={form} options={options} />
      <RarityAndLanguage form={form} options={options} />
    </RequestSection>
  );
}

function CardPhotos({ form }: Pick<FormProps, 'form'>) {
  return (
    <RequestRow>
      <RequestPhotoField
        label={labels.front}
        side="foto da frente"
        required
        value={form.values.frontImageUrl}
        onChange={(url) => form.setPhoto('frontImageUrl', url)}
        error={form.errors.frontImageUrl?.message}
      />
      <RequestPhotoField
        label={labels.back}
        side="foto do verso"
        optionalLabel={labels.optional}
        value={form.values.backImageUrl}
        onChange={(url) => form.setPhoto('backImageUrl', url)}
      />
    </RequestRow>
  );
}

function PhotosSection({ form }: Pick<FormProps, 'form'>) {
  return (
    <RequestSection
      step="02"
      title={labels.photosTitle}
      subtitle={requestPageLabels.photosSubtitle}
    >
      <RequestTip text={labels.tip} />
      <CardPhotos form={form} />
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
    <RequestFormShell
      onSubmit={form.submit}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
    >
      <IdentificationSection form={form} options={options} />
      <PhotosSection form={form} />
    </RequestFormShell>
  );
}
