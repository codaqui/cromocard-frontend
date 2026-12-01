import type { DragEvent } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import { photoFieldLabels as labels } from '../../customer-requests.labels';
import {
  ACCEPTED_PHOTO_TYPES,
  type RequestPhoto,
  useRequestPhoto,
} from '../../hooks/useRequestPhoto';
import styles from './RequestPhotoField.module.css';

interface RequestPhotoFieldProps {
  label: string;
  /** Como a foto aparece no convite: "foto da frente", "foto do verso". */
  side: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
  required?: boolean;
  optionalLabel?: string;
}

const allowDrop = (event: DragEvent) => event.preventDefault();

const fileNameOfUrl = (url: string) => url.slice(url.lastIndexOf('/') + 1);

interface PhotoContentProps {
  field: RequestPhotoFieldProps;
  photo: RequestPhoto;
}

function PhotoInput({ label, photo }: { label: string; photo: RequestPhoto }) {
  return (
    <input
      type="file"
      className={styles.hiddenInput}
      accept={ACCEPTED_PHOTO_TYPES}
      aria-label={label}
      disabled={photo.isPending}
      onChange={photo.select}
    />
  );
}

function PhotoPreview({ field, photo }: PhotoContentProps) {
  const name = photo.fileName ?? fileNameOfUrl(field.value);

  return (
    <div className={styles.preview} onDragOver={allowDrop} onDrop={photo.drop}>
      <img className={styles.image} src={field.value} alt={`Prévia: ${field.label}`} />
      <span className={styles.fileName}>
        <Icon name="addPhoto" size={12} />
        {name}
      </span>
      <div className={styles.previewFooter}>
        <span className={styles.ready}>{labels.ready}</span>
        <label className={styles.change}>
          <Icon name="refresh" size={14} />
          {photo.isPending ? labels.sending : labels.change}
          <PhotoInput label={`${labels.change}: ${field.label}`} photo={photo} />
        </label>
      </div>
    </div>
  );
}

function PhotoPicker({ field, photo }: PhotoContentProps) {
  return (
    <label className={styles.picker} onDragOver={allowDrop} onDrop={photo.drop}>
      <span className={styles.uploadIcon}>
        <Icon name="cloudUpload" size={22} />
      </span>
      <strong className={styles.drop}>{labels.drop(field.side)}</strong>
      <span className={styles.formats}>{labels.formats}</span>
      <span className={styles.browse}>{photo.isPending ? labels.sending : labels.browse}</span>
      <PhotoInput label={field.label} photo={photo} />
    </label>
  );
}

function PhotoHeading({ field }: { field: RequestPhotoFieldProps }) {
  return (
    <div className={styles.heading}>
      <span className={cn(styles.label, field.required && styles.requiredLabel)}>
        {field.label}
      </span>
      {field.optionalLabel && <span className={styles.optional}>{field.optionalLabel}</span>}
    </div>
  );
}

export function RequestPhotoField(field: RequestPhotoFieldProps) {
  const photo = useRequestPhoto(field.onChange);
  const error = photo.rejection ?? field.error;

  return (
    <div className={styles.field}>
      <PhotoHeading field={field} />
      {field.value ? (
        <PhotoPreview field={field} photo={photo} />
      ) : (
        <PhotoPicker field={field} photo={photo} />
      )}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
