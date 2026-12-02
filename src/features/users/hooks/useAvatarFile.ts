import { type ChangeEvent, type DragEvent, useEffect, useState } from 'react';

import { AVATAR_MAX_MEGABYTES, avatarDialogTexts as texts } from '../profile.labels';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = AVATAR_MAX_MEGABYTES * 1024 * 1024;

export function avatarFileError(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return texts.invalidType;
  return file.size > MAX_BYTES ? texts.tooLarge : null;
}

export function useAvatarFile() {
  const [selection, setSelection] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selection) return undefined;
    return () => URL.revokeObjectURL(selection.url);
  }, [selection]);

  const choose = (chosen: File | undefined) => {
    if (!chosen) return;
    const chosenError = avatarFileError(chosen);
    setError(chosenError);
    setSelection(chosenError ? null : { file: chosen, url: URL.createObjectURL(chosen) });
  };

  return {
    file: selection?.file ?? null,
    error,
    previewUrl: selection?.url ?? null,
    select: (event: ChangeEvent<HTMLInputElement>) => choose(event.target.files?.[0]),
    drop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      choose(event.dataTransfer.files[0]);
    },
  };
}
