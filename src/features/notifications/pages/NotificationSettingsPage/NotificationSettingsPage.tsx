import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Toast } from '@/components/Toast/Toast';
import { AccountSecuritySection } from '@/features/auth';
import { PrivacySection } from '@/features/collection';
import { DeleteAccountSection, useMe } from '@/features/users';

import { ChannelCards } from '../../components/ChannelCards/ChannelCards';
import { EventPreferences } from '../../components/EventPreferences/EventPreferences';
import { SettingsHeader } from '../../components/SettingsHeader/SettingsHeader';
import { type Channel, usePreferencesDraft } from '../../hooks/usePreferencesDraft';
import { settingsTexts } from '../../notifications.labels';
import {
  useNotificationPreferences,
  useRestoreNotificationPreferences,
  useSaveNotificationPreferences,
} from '../../notifications.queries';
import type { NotificationPreferences } from '../../notifications.types';
import styles from './NotificationSettingsPage.module.css';

interface Feedback {
  message: string;
  tone: 'success' | 'danger';
}

type Notify = (feedback: Feedback) => void;

function useSettingsActions(notify: Notify) {
  const save = useSaveNotificationPreferences();
  const restore = useRestoreNotificationPreferences();
  const fail = () => notify({ message: settingsTexts.saveError, tone: 'danger' });
  return {
    isBusy: save.isPending || restore.isPending,
    save: (draft: NotificationPreferences) =>
      save.mutate(draft, {
        onSuccess: () => notify({ message: settingsTexts.saved, tone: 'success' }),
        onError: fail,
      }),
    restore: () =>
      restore.mutate(undefined, {
        onSuccess: () => notify({ message: settingsTexts.restored, tone: 'success' }),
        onError: fail,
      }),
  };
}

function AccountAndChannels({
  draft,
  onChange,
}: {
  draft: NotificationPreferences;
  onChange: (channel: Channel, on: boolean) => void;
}) {
  const { data: me } = useMe();
  return (
    <>
      <AccountSecuritySection />
      <PrivacySection />
      <ChannelCards channels={draft.channels} email={me?.email} onChange={onChange} />
    </>
  );
}

function SettingsForm({ initial, notify }: { initial: NotificationPreferences; notify: Notify }) {
  const { draft, setChannel, setEvent, activeChannels, reset } = usePreferencesDraft(initial);
  const actions = useSettingsActions(notify);
  return (
    <>
      <SettingsHeader
        activeChannels={activeChannels}
        isRestoring={actions.isBusy}
        onRestore={actions.restore}
      />
      <AccountAndChannels draft={draft} onChange={setChannel} />
      <EventPreferences preferences={draft} onChange={setEvent} />
      <DeleteAccountSection />
      <footer className={styles.footer}>
        <p className={styles.footerHint}>{settingsTexts.footerHint}</p>
        <Button variant="secondary" onClick={reset}>
          {settingsTexts.cancel}
        </Button>
        <Button disabled={actions.isBusy} onClick={() => actions.save(draft)}>
          {settingsTexts.save}
        </Button>
      </footer>
    </>
  );
}

export function NotificationSettingsPage() {
  const query = useNotificationPreferences();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  return (
    <div className={styles.page}>
      {query.isPending && <LoadingState message={settingsTexts.loading} />}
      {query.isError && <ErrorState title={settingsTexts.loadError} message="" />}
      {query.data && (
        <SettingsForm key={query.dataUpdatedAt} initial={query.data} notify={setFeedback} />
      )}
      <Toast
        message={feedback?.message ?? null}
        tone={feedback?.tone}
        placement="top"
        onDismiss={() => setFeedback(null)}
      />
    </div>
  );
}
