import { type ChangeEvent, type DragEvent, useId, useState } from 'react';

import { Icon } from '@/components/Icon/Icon';

import { SELLER_PROFILE_TEXT } from '../../seller-profile.labels';
import { useUploadLogo } from '../../seller-profile.queries';
import { ACCEPTED_LOGO_TYPES, isAcceptedLogo } from '../../seller-profile.schemas';
import styles from './LogoUpload.module.css';

interface LogoUploadProps {
  value: string | null;
  onChange: (url: string) => void;
}

function useLogoUpload(onChange: (url: string) => void) {
  const upload = useUploadLogo();
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const select = (file: File) => {
    setError(null);
    if (!isAcceptedLogo(file)) return setError(SELLER_PROFILE_TEXT.logoInvalid);
    upload.mutate(file, {
      onSuccess: ({ url }) => {
        setFileName(file.name);
        onChange(url);
      },
      onError: () => setError(SELLER_PROFILE_TEXT.logoUploadError),
    });
  };
  return { select, fileName, error, isUploading: upload.isPending };
}

function dropHandlers(onSelect: (file: File) => void) {
  return {
    onDragOver: (event: DragEvent) => event.preventDefault(),
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      const file = event.dataTransfer.files[0];
      if (file) onSelect(file);
    },
  };
}

function LogoPreview({ value, fileName }: { value: string | null; fileName: string | null }) {
  if (fileName) return <span className={styles.file}>{`✓ ${fileName}`}</span>;
  if (value) return <img className={styles.preview} src={value} alt="Logo atual da loja" />;
  return null;
}

function LogoInput({ id, onSelect }: { id: string; onSelect: (file: File) => void }) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onSelect(file);
  };
  return (
    <input
      id={id}
      type="file"
      accept={ACCEPTED_LOGO_TYPES}
      className={styles.input}
      aria-label={SELLER_PROFILE_TEXT.logo}
      onChange={handleChange}
    />
  );
}

export function LogoUpload({ value, onChange }: LogoUploadProps) {
  const inputId = useId();
  const { select, fileName, error, isUploading } = useLogoUpload(onChange);

  return (
    <div className={styles.field}>
      <label
        htmlFor={inputId}
        className={styles.drop}
        aria-busy={isUploading}
        {...dropHandlers(select)}
      >
        <Icon name="addPhoto" size={22} />
        <span className={styles.title}>{SELLER_PROFILE_TEXT.logo}</span>
        <span className={styles.hint}>{SELLER_PROFILE_TEXT.logoHint}</span>
        <LogoPreview value={value} fileName={fileName} />
      </label>
      <LogoInput id={inputId} onSelect={select} />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
