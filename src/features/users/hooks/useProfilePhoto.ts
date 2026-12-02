import { useState } from 'react';

import { avatarDialogTexts, profileCardTexts } from '../profile.labels';
import { useRemoveAvatar, useUploadAvatar } from '../profile.queries';
import type { Notify } from './useProfileAddresses';

export function useProfilePhoto(notify: Notify) {
  const [isOpen, setOpen] = useState(false);
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();

  const open = () => {
    upload.reset();
    remove.reset();
    setOpen(true);
  };
  const close = () => setOpen(false);
  const done = (message: string) => () => {
    close();
    notify(message);
  };

  return {
    isOpen,
    open,
    close,
    isSubmitting: upload.isPending || remove.isPending,
    errorMessage: (upload.error ?? remove.error)?.message,
    apply: (file: File) => upload.mutate(file, { onSuccess: done(avatarDialogTexts.saved) }),
    remove: () => remove.mutate(undefined, { onSuccess: done(profileCardTexts.photoRemoved) }),
  };
}
