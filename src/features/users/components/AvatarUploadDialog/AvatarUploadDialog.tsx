import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';

import { useAvatarFile } from '../../hooks/useAvatarFile';
import { avatarDialogTexts as texts } from '../../profile.labels';
import styles from './AvatarUploadDialog.module.css';

interface AvatarUploadDialogProps {
  open: boolean;
  currentPhotoUrl: string | null;
  initials: string;
  isSubmitting: boolean;
  errorMessage?: string;
  onApply: (file: File) => void;
  onRemove: () => void;
  onClose: () => void;
}

type AvatarFile = ReturnType<typeof useAvatarFile>;

function Preview({ url, initials }: { url: string | null; initials: string }) {
  return (
    <div className={styles.preview}>
      {url ? <img className={styles.photo} src={url} alt="" /> : <span>{initials}</span>}
    </div>
  );
}

function Dropzone({ avatar }: { avatar: AvatarFile }) {
  return (
    <div className={styles.importArea}>
      <p className={styles.importLabel}>{texts.importLabel}</p>
      <label
        className={styles.dropzone}
        onDragOver={(event) => event.preventDefault()}
        onDrop={avatar.drop}
      >
        <span className={styles.dropIcon}>
          <Icon name="cloudUpload" size={22} />
        </span>
        <strong className={styles.dropTitle}>{avatar.file?.name ?? texts.drop}</strong>
        <span className={styles.dropHint}>{texts.dropHint}</span>
        <input
          type="file"
          className={styles.hiddenInput}
          accept="image/png,image/jpeg,image/webp"
          aria-label={texts.fileInput}
          onChange={avatar.select}
        />
      </label>
    </div>
  );
}

function DialogBody({ avatar, props }: { avatar: AvatarFile; props: AvatarUploadDialogProps }) {
  return (
    <>
      <div className={styles.body}>
        <Preview url={avatar.previewUrl ?? props.currentPhotoUrl} initials={props.initials} />
        <Dropzone avatar={avatar} />
      </div>
      <FormError message={avatar.error ?? props.errorMessage} />
    </>
  );
}

function DialogFooter({ avatar, props }: { avatar: AvatarFile; props: AvatarUploadDialogProps }) {
  const { file } = avatar;
  return (
    <div className={styles.footer}>
      <button
        type="button"
        className={styles.remove}
        disabled={!props.currentPhotoUrl || props.isSubmitting}
        onClick={props.onRemove}
      >
        <Icon name="delete" size={16} />
        {texts.remove}
      </button>
      <Button variant="secondary" onClick={props.onClose}>
        {texts.cancel}
      </Button>
      <Button disabled={!file || props.isSubmitting} onClick={() => file && props.onApply(file)}>
        <Icon name="checkCircleOutline" size={16} />
        {texts.apply}
      </Button>
    </div>
  );
}

function AvatarDialogContent(props: AvatarUploadDialogProps) {
  const avatar = useAvatarFile();
  return (
    <Modal
      open
      size="form"
      title={texts.title}
      subtitle={texts.subtitle}
      icon="person"
      onClose={props.onClose}
      footer={<DialogFooter avatar={avatar} props={props} />}
    >
      <DialogBody avatar={avatar} props={props} />
    </Modal>
  );
}

export function AvatarUploadDialog(props: AvatarUploadDialogProps) {
  return props.open ? <AvatarDialogContent {...props} /> : null;
}
