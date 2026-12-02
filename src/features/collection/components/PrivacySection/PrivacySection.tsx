import { useState } from 'react';

import { Switch } from '@/components/Switch/Switch';
import { Toast } from '@/components/Toast/Toast';

import { privacyTexts as texts } from '../../collection.labels';
import { useCollectionPrivacy, useUpdateCollectionPrivacy } from '../../collection.queries';
import styles from './PrivacySection.module.css';

interface Feedback {
  message: string;
  tone: 'success' | 'danger';
}

function usePrivacyToggle() {
  const query = useCollectionPrivacy();
  const mutation = useUpdateCollectionPrivacy();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const change = (isPublic: boolean) =>
    mutation.mutate(
      { isPublic },
      {
        onSuccess: () =>
          setFeedback({
            message: isPublic ? texts.savedPublic : texts.savedPrivate,
            tone: 'success',
          }),
        onError: () => setFeedback({ message: texts.saveError, tone: 'danger' }),
      },
    );
  return {
    query,
    isSaving: mutation.isPending,
    change,
    feedback,
    dismiss: () => setFeedback(null),
  };
}

function PrivacySwitch({ toggle }: { toggle: ReturnType<typeof usePrivacyToggle> }) {
  const { query } = toggle;
  if (query.isError) return <span className={styles.muted}>{texts.loadError}</span>;
  return (
    <Switch
      label={texts.switchLabel}
      checked={query.data?.isPublic ?? false}
      disabled={query.isPending || toggle.isSaving}
      onChange={toggle.change}
    />
  );
}

function PrivacyRow({ toggle }: { toggle: ReturnType<typeof usePrivacyToggle> }) {
  return (
    <div className={styles.row}>
      <PrivacySwitch toggle={toggle} />
      <div className={styles.text}>
        <span className={styles.label}>{texts.switchLabel}</span>
        <span className={styles.muted}>{texts.hint}</span>
      </div>
    </div>
  );
}

export function PrivacySection() {
  const toggle = usePrivacyToggle();
  return (
    <section className={styles.section} aria-labelledby="privacy-title">
      <header className={styles.header}>
        <h2 id="privacy-title" className={styles.heading}>
          {texts.title}
        </h2>
        <p className={styles.muted}>{texts.subtitle}</p>
      </header>
      <PrivacyRow toggle={toggle} />
      <Toast
        message={toggle.feedback?.message ?? null}
        tone={toggle.feedback?.tone}
        placement="top"
        onDismiss={toggle.dismiss}
      />
    </section>
  );
}
