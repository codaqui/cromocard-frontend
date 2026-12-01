import { useId } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { Select } from '@/components/Select/Select';
import { TextField } from '@/components/TextField/TextField';

import { albumRequestLabels as labels, requestPageLabels } from '../../customer-requests.labels';
import type { RequestOptions } from '../../customer-requests.types';
import type { AlbumRequestForm as AlbumRequestFormApi } from '../../hooks/useAlbumRequestForm';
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

interface AlbumRequestFormProps {
  form: AlbumRequestFormApi;
  options: RequestOptions;
  isSubmitting: boolean;
  errorMessage?: string;
}

type FormProps = Pick<AlbumRequestFormProps, 'form' | 'options'>;
type FieldProps = Pick<AlbumRequestFormProps, 'form'>;

function TitleField({ form }: FieldProps) {
  return (
    <RequestField label={labels.name} aside={requestPageLabels.nameHint}>
      <TextField
        label={labels.name}
        hideLabel
        className={requestInputClassName}
        endAdornment={<Icon name="badge" size={20} />}
        error={form.errors.title?.message}
        {...form.register('title')}
      />
    </RequestField>
  );
}

function TotalCardsField({ form }: FieldProps) {
  return (
    <RequestField label={labels.totalCards}>
      <TextField
        label={labels.totalCards}
        hideLabel
        className={requestInputClassName}
        inputMode="numeric"
        endAdornment={<HashAdornment />}
        error={form.errors.totalCards?.message}
        {...form.register('totalCards')}
      />
    </RequestField>
  );
}

function YearField({ form }: FieldProps) {
  return (
    <RequestField label={labels.year}>
      <TextField
        label={labels.year}
        hideLabel
        className={requestInputClassName}
        inputMode="numeric"
        maxLength={4}
        endAdornment={<Icon name="calendar" size={20} />}
        error={form.errors.year?.message}
        {...form.register('year')}
      />
    </RequestField>
  );
}

/** Texto livre com as editoras já usadas como sugestão (CCD010, R10, L5). */
function PublisherField({ form, options }: FormProps) {
  const listId = useId();
  return (
    <RequestField label={labels.publisher} aside={<Icon name="addBox" size={16} />}>
      <TextField
        label={labels.publisher}
        hideLabel
        className={requestInputClassName}
        list={listId}
        autoComplete="off"
        endAdornment={<Icon name="expandMore" size={20} />}
        error={form.errors.publisher?.message}
        {...form.register('publisher')}
      />
      <datalist id={listId}>
        {options.publishers.map((publisher) => (
          <option key={publisher} value={publisher} />
        ))}
      </datalist>
    </RequestField>
  );
}

function ReferenceUrlField({ form }: FieldProps) {
  return (
    <RequestField label={labels.referenceUrl}>
      <TextField
        label={labels.referenceUrl}
        hideLabel
        className={requestInputClassName}
        inputMode="url"
        error={form.errors.referenceUrl?.message}
        {...form.register('referenceUrl')}
      />
    </RequestField>
  );
}

function LanguageField({ form, options }: FormProps) {
  return (
    <RequestField label={labels.language}>
      <Select
        label={labels.language}
        hideLabel
        className={requestInputClassName}
        placeholder={labels.languagePlaceholder}
        options={options.languages.map(({ code, name }) => ({ value: code, label: name }))}
        trailingIcon="language"
        {...form.register('languageCode')}
      />
    </RequestField>
  );
}

function FranchiseField({ form, options }: FormProps) {
  return (
    <FranchisePicker
      label={requestPageLabels.franchise}
      categories={options.categories}
      value={form.values.categoryId ?? ''}
      locked={null}
      onChoose={form.chooseFranchise}
      error={form.errors.categoryId?.message}
    />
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
      <TitleField form={form} />
      <RequestRow>
        <TotalCardsField form={form} />
        <YearField form={form} />
      </RequestRow>
      <PublisherField form={form} options={options} />
      <FranchiseField form={form} options={options} />
      <RequestRow>
        <ReferenceUrlField form={form} />
        <LanguageField form={form} options={options} />
      </RequestRow>
    </RequestSection>
  );
}

function CoverSection({ form }: FieldProps) {
  return (
    <RequestSection step="02" title={labels.coverTitle} subtitle={requestPageLabels.photosSubtitle}>
      <RequestTip text={labels.tip} />
      <RequestPhotoField
        label={labels.cover}
        side="foto da capa"
        value={form.values.coverUrl ?? ''}
        onChange={form.setCover}
      />
    </RequestSection>
  );
}

/** Formulário "Solicitar álbum" (CCD010, R3, R4, R10–R12; frame 1160-29609). */
export function AlbumRequestForm({
  form,
  options,
  isSubmitting,
  errorMessage,
}: AlbumRequestFormProps) {
  return (
    <RequestFormShell
      onSubmit={form.submit}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
    >
      <IdentificationSection form={form} options={options} />
      <CoverSection form={form} />
    </RequestFormShell>
  );
}
