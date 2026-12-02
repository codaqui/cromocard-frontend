import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import { TextField } from '@/components/TextField/TextField';
import { Textarea } from '@/components/Textarea/Textarea';

import { type PersonalInfoFormOptions, usePersonalInfoForm } from '../../hooks/usePersonalInfoForm';
import { PUBLIC_PROFILE_BASE, personalInfoTexts as texts } from '../../profile.labels';
import type { ProfileFormValues } from '../../profile.schemas';
import styles from './PersonalInfoForm.module.css';

interface PersonalInfoFormProps extends PersonalInfoFormOptions {
  isSubmitting: boolean;
}

type FormApi = ReturnType<typeof usePersonalInfoForm>;

function labelWithError(label: string, error: string | undefined): string {
  return error ? `${label} • ${error}` : label;
}

function fieldOf(form: FormApi, name: keyof ProfileFormValues) {
  const error = form.errors[name]?.message;
  return { ...form.register(name), 'aria-invalid': Boolean(error), error };
}

function NameField({ form }: { form: FormApi }) {
  const { error, ...name } = fieldOf(form, 'name');
  return (
    <div className={styles.field} data-invalid={Boolean(error)}>
      <TextField
        plainLabel
        label={error ? labelWithError(texts.nameWithError, error) : `${texts.name} *`}
        icon="person"
        autoComplete="name"
        {...name}
      />
    </div>
  );
}

function UsernameField({ form }: { form: FormApi }) {
  const { error, ...username } = fieldOf(form, 'username');
  return (
    <div className={`${styles.field} ${styles.username}`} data-invalid={Boolean(error)}>
      <TextField
        plainLabel
        label={labelWithError(texts.username, error)}
        labelAside={PUBLIC_PROFILE_BASE}
        prefixText="@"
        autoComplete="username"
        {...username}
      />
    </div>
  );
}

function EmailField({ me }: { me: PersonalInfoFormProps['me'] }) {
  return (
    <div className={`${styles.field} ${styles.email}`}>
      <TextField
        plainLabel
        label={texts.email}
        labelAside={me.emailVerified ? texts.verified : undefined}
        icon="envelope"
        value={me.email}
        readOnly
      />
    </div>
  );
}

function PhoneField({ form }: { form: FormApi }) {
  const { error, ...phone } = fieldOf(form, 'phone');
  return (
    <div className={styles.field} data-invalid={Boolean(error)}>
      <TextField
        plainLabel
        label={labelWithError(texts.phone, error)}
        icon="phone"
        inputMode="tel"
        autoComplete="tel"
        placeholder={texts.phonePlaceholder}
        {...phone}
      />
    </div>
  );
}

function BioField({ form }: { form: FormApi }) {
  const { error, ...bio } = fieldOf(form, 'bio');
  return (
    <div className={`${styles.field} ${styles.wide}`} data-invalid={Boolean(error)}>
      <Textarea
        plainLabel
        label={labelWithError(texts.bio, error)}
        labelAside={texts.bioCounter(form.bioLength)}
        rows={2}
        {...bio}
      />
    </div>
  );
}

function FormFooter({ onDiscard, isSubmitting }: { onDiscard: () => void; isSubmitting: boolean }) {
  return (
    <footer className={styles.footer}>
      <button type="button" className={styles.discard} onClick={onDiscard}>
        {texts.discard}
      </button>
      <Button type="submit" disabled={isSubmitting}>
        <Icon name="save" size={16} />
        {texts.save}
      </Button>
    </footer>
  );
}

export function PersonalInfoForm({ isSubmitting, ...options }: PersonalInfoFormProps) {
  const form = usePersonalInfoForm(options);
  return (
    <form className={styles.card} noValidate onSubmit={form.submit} aria-label={texts.title}>
      <h2 className={styles.title}>
        <Icon name="badge" size={20} />
        {texts.title}
      </h2>
      <div className={styles.grid}>
        <NameField form={form} />
        <UsernameField form={form} />
        <EmailField me={options.me} />
        <PhoneField form={form} />
        <BioField form={form} />
      </div>
      <FormError message={form.formError} />
      <FormFooter onDiscard={form.discard} isSubmitting={isSubmitting} />
    </form>
  );
}
