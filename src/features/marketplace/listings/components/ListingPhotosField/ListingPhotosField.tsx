import { type ChangeEvent, type DragEvent, useId, useState } from 'react';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import { PHOTO_REJECTED_MESSAGE, photoSlotLabelOf } from '../../listings.labels';
import {
  ACCEPTED_PHOTO_TYPES,
  isAcceptedPhoto,
  photoSlotCount,
  withoutPhotoAt,
  withPhotoAt,
} from '../../listings.photos';
import { useUploadListingPhoto } from '../../listings.queries';
import styles from './ListingPhotosField.module.css';

interface ListingPhotosFieldProps {
  value: string[];
  currentPhotos: () => string[];
  onChange: (photoUrls: string[]) => void;
  keptPhotos?: string[];
}

interface PhotoSlotProps {
  index: number;
  url?: string;
  kept: boolean;
  editing: boolean;
  onUpload: (index: number, url: string) => void;
  onRemove: (index: number) => void;
  onReject: (message: string | null) => void;
}

const allowDrop = (event: DragEvent) => event.preventDefault();

const EDIT_SLOT_ICONS: IconName[] = ['addPhoto', 'flip'];

function slotIconOf({ index, editing }: Pick<PhotoSlotProps, 'index' | 'editing'>): IconName {
  return editing ? (EDIT_SLOT_ICONS[index] ?? 'addPhoto') : 'cloudUpload';
}

function usePhotoUpload({ index, onUpload, onReject }: PhotoSlotProps) {
  const upload = useUploadListingPhoto();

  const send = (file?: File) => {
    if (!file) return;
    if (!isAcceptedPhoto(file)) return onReject(PHOTO_REJECTED_MESSAGE);
    onReject(null);
    upload.mutate(file, {
      onSuccess: ({ url }) => onUpload(index, url),
      onError: (error) => onReject(error.message),
    });
  };

  return {
    isPending: upload.isPending,
    select: (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      send(file);
    },
    drop: (event: DragEvent) => {
      event.preventDefault();
      if (!upload.isPending) send(event.dataTransfer.files[0]);
    },
  };
}

type PhotoUpload = ReturnType<typeof usePhotoUpload>;

function KeptPhotoStatus() {
  return (
    <>
      <span className={styles.hint}>Clique para trocar a foto</span>
      <span className={styles.loaded}>✓ Foto atual mantida</span>
    </>
  );
}

function SlotStatus({
  index,
  url,
  kept,
  isPending,
}: {
  index: number;
  url?: string;
  kept: boolean;
  isPending: boolean;
}) {
  if (isPending) return <span className={styles.hint}>Enviando a foto…</span>;
  if (url && kept) return <KeptPhotoStatus />;
  if (!url) return <span className={styles.hint}>Arraste ou clique para enviar</span>;
  return (
    <span className={styles.loaded}>
      <Icon name="check" size={12} />
      Foto {index + 1} Carregada
    </span>
  );
}

function SlotPicker({ slot, upload }: { slot: PhotoSlotProps; upload: PhotoUpload }) {
  const label = photoSlotLabelOf(slot.index);

  return (
    <label className={styles.picker}>
      <Icon name={slotIconOf(slot)} size={22} />
      <strong className={styles.title}>{label}</strong>
      <SlotStatus index={slot.index} url={slot.url} kept={slot.kept} isPending={upload.isPending} />
      <input
        type="file"
        className={styles.hiddenInput}
        accept={ACCEPTED_PHOTO_TYPES}
        aria-label={`Enviar ${label}`}
        disabled={upload.isPending}
        onChange={upload.select}
      />
    </label>
  );
}

function PhotoSlot(slot: PhotoSlotProps) {
  const upload = usePhotoUpload(slot);

  return (
    <div
      className={cn(styles.slot, slot.url && styles.filled)}
      onDragOver={allowDrop}
      onDrop={upload.drop}
    >
      <SlotPicker slot={slot} upload={upload} />
      {slot.url && (
        <button
          type="button"
          className={styles.remove}
          aria-label={`Remover ${photoSlotLabelOf(slot.index)}`}
          onClick={() => slot.onRemove(slot.index)}
        >
          <Icon name="delete" size={16} />
        </button>
      )}
    </div>
  );
}

function PhotoSlots({
  value,
  currentPhotos,
  onChange,
  onReject,
  keptPhotos,
}: ListingPhotosFieldProps & Pick<PhotoSlotProps, 'onReject'>) {
  const slots = Array.from({ length: photoSlotCount(value.length) }, (_, index) => index);

  return (
    <div className={styles.grid}>
      {slots.map((index) => (
        <PhotoSlot
          key={index}
          index={index}
          url={value[index]}
          kept={keptPhotos?.includes(value[index] ?? '') ?? false}
          editing={keptPhotos !== undefined}
          onUpload={(position, url) => onChange(withPhotoAt(currentPhotos(), position, url))}
          onRemove={(position) => onChange(withoutPhotoAt(currentPhotos(), position))}
          onReject={onReject}
        />
      ))}
    </div>
  );
}

export function ListingPhotosField(props: ListingPhotosFieldProps) {
  const labelId = useId();
  const [rejection, setRejection] = useState<string | null>(null);

  return (
    <div className={styles.field} role="group" aria-labelledby={labelId}>
      <span id={labelId} className={styles.label}>
        Fotos (opcional, até 4)
      </span>
      <PhotoSlots {...props} onReject={setRejection} />
      {rejection && (
        <span className={styles.error} role="alert">
          {rejection}
        </span>
      )}
    </div>
  );
}
