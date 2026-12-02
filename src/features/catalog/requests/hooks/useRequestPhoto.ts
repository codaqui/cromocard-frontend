import { type ChangeEvent, type DragEvent, useState } from 'react';

import { photoFieldLabels as labels } from '../customer-requests.labels';
import { useUploadRequestImage } from '../customer-requests.queries';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export const ACCEPTED_PHOTO_TYPES = ACCEPTED_TYPES.join(',');

/** A tela recusa o tipo e o tamanho antes de enviar (CCD023, CA5 e CA13); a API confere de novo. */
export function rejectionOf(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return labels.wrongType;
  if (file.size > MAX_PHOTO_BYTES) return labels.tooLarge;
  return null;
}

function usePhotoUpload(onUploaded: (url: string) => void) {
  const upload = useUploadRequestImage();
  const [fileName, setFileName] = useState<string | null>(null);
  const [rejection, setRejection] = useState<string | null>(null);

  const send = (file: File) => {
    setRejection(rejectionOf(file));
    if (rejectionOf(file)) return;
    upload.mutate(file, {
      onSuccess: ({ url }) => {
        setFileName(file.name);
        onUploaded(url);
      },
      onError: (error) => setRejection(error.message),
    });
  };

  return { fileName, rejection, isPending: upload.isPending, send };
}

export function useRequestPhoto(onUploaded: (url: string) => void) {
  const { send, ...state } = usePhotoUpload(onUploaded);
  const sendIfAny = (file?: File) => file && send(file);

  return {
    ...state,
    select: (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      sendIfAny(file);
    },
    drop: (event: DragEvent) => {
      event.preventDefault();
      if (!state.isPending) sendIfAny(event.dataTransfer.files[0]);
    },
  };
}

export type RequestPhoto = ReturnType<typeof useRequestPhoto>;
