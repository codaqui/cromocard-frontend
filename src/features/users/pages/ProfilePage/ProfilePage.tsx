import { useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { PageIntro } from '@/components/PageIntro/PageIntro';
import { Toast } from '@/components/Toast/Toast';
import { AccessibilitySettings } from '@/features/accessibility';

import { AvatarUploadDialog } from '../../components/AvatarUploadDialog/AvatarUploadDialog';
import { DeleteAccountSection } from '../../components/DeleteAccountSection/DeleteAccountSection';
import { PersonalInfoForm } from '../../components/PersonalInfoForm/PersonalInfoForm';
import { ProfileAddresses } from '../../components/ProfileAddresses/ProfileAddresses';
import { ProfileCard } from '../../components/ProfileCard/ProfileCard';
import type { Notify } from '../../hooks/useProfileAddresses';
import { useProfilePhoto } from '../../hooks/useProfilePhoto';
import { profileInitialsOf } from '../../profile.format';
import { personalInfoTexts, profileTexts } from '../../profile.labels';
import { useUpdateMe } from '../../profile.queries';
import type { MyProfile } from '../../users.types';
import { useMe } from '../../users.queries';
import styles from './ProfilePage.module.css';

interface Feedback {
  message: string;
  detail?: string;
}

function PersonalInfo({ me, onSaved }: { me: MyProfile; onSaved: () => void }) {
  const updateMe = useUpdateMe();
  return (
    <PersonalInfoForm
      me={me}
      apiError={updateMe.error}
      isSubmitting={updateMe.isPending}
      onSubmit={(input) => updateMe.mutate(input, { onSuccess: onSaved })}
    />
  );
}

function ProfileSummary({ me, notify }: { me: MyProfile; notify: (feedback: Feedback) => void }) {
  const photo = useProfilePhoto((message) => notify({ message }));
  const saved = { message: personalInfoTexts.saved, detail: personalInfoTexts.savedDetail };
  return (
    <div className={styles.summary}>
      <ProfileCard me={me} onChangePhoto={photo.open} onRemovePhoto={photo.remove} />
      <PersonalInfo me={me} onSaved={() => notify(saved)} />
      <AvatarUploadDialog
        open={photo.isOpen}
        currentPhotoUrl={me.profile.avatarUrl}
        initials={profileInitialsOf(me.name)}
        isSubmitting={photo.isSubmitting}
        errorMessage={photo.errorMessage}
        onApply={photo.apply}
        onRemove={photo.remove}
        onClose={photo.close}
      />
    </div>
  );
}

function ProfileContent({ me }: { me: MyProfile }) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const notify: Notify = (message) => setFeedback({ message });
  return (
    <>
      <ProfileSummary me={me} notify={setFeedback} />
      <ProfileAddresses notify={notify} />
      <AccessibilitySettings />
      <DeleteAccountSection />
      <Toast
        message={feedback?.message ?? null}
        detail={feedback?.detail}
        tone="success"
        onDismiss={() => setFeedback(null)}
      />
    </>
  );
}

export function ProfilePage() {
  const meQuery = useMe();
  return (
    <section className={styles.page}>
      <PageIntro
        eyebrow={profileTexts.eyebrow}
        title={profileTexts.title}
        description={profileTexts.description}
      />
      {meQuery.isPending && <LoadingState />}
      {meQuery.isError && <ErrorState title={profileTexts.loadError} message="" />}
      {meQuery.data && <ProfileContent me={meQuery.data} />}
    </section>
  );
}
