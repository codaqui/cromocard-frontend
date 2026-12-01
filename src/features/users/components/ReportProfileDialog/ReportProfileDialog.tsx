import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';
import { cn } from '@/utils/cn';

import { type ProfileReportForm, useProfileReportForm } from '../../hooks/useProfileReportForm';
import {
  PROFILE_REPORT_DESCRIPTION_MAX_LENGTH,
  PROFILE_REPORT_REASONS,
  profileReportTexts as texts,
} from '../../profile-report.labels';
import styles from './ReportProfileDialog.module.css';

interface ReportProfileDialogProps {
  profile: { id: string; username: string };
  onClose: () => void;
  onDone: () => void;
}

function FieldAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className={styles.fieldError} role="alert">
      {message}
    </p>
  );
}

function ReasonOptions({ report }: { report: ProfileReportForm }) {
  const { form } = report;
  const selected = form.watch('reason');
  const error = form.formState.errors.reason?.message;
  return (
    <fieldset className={styles.reasons}>
      <legend className={styles.hidden}>{texts.reasons}</legend>
      {PROFILE_REPORT_REASONS.map((reason) => (
        <label key={reason} className={cn(styles.option, selected === reason && styles.checked)}>
          <input
            type="radio"
            value={reason}
            className={styles.radio}
            {...form.register('reason')}
          />
          <span className={styles.optionLabel}>{reason}</span>
        </label>
      ))}
      <FieldAlert message={error} />
    </fieldset>
  );
}

function DescriptionField({ report }: { report: ProfileReportForm }) {
  const error = report.form.formState.errors.description?.message;
  return (
    <label className={styles.field}>
      <span className={styles.label}>{texts.description}</span>
      <input
        className={styles.input}
        maxLength={PROFILE_REPORT_DESCRIPTION_MAX_LENGTH}
        {...report.form.register('description')}
      />
      {error && <span className={styles.fieldError}>{error}</span>}
    </label>
  );
}

function Footer({ report, onClose }: { report: ProfileReportForm; onClose: () => void }) {
  return (
    <>
      <Button variant="secondary" onClick={onClose}>
        {texts.cancel}
      </Button>
      <Button variant="danger" disabled={report.pending} onClick={() => void report.submit()}>
        {texts.submit}
      </Button>
    </>
  );
}

export function ReportProfileDialog({ profile, onClose, onDone }: ReportProfileDialogProps) {
  const report = useProfileReportForm(profile.id, onDone);
  return (
    <Modal
      open
      size="narrow"
      title={texts.title(profile.username)}
      subtitle={texts.subtitle}
      onClose={onClose}
      footer={<Footer report={report} onClose={onClose} />}
    >
      <div className={styles.body}>
        <ReasonOptions report={report} />
        <DescriptionField report={report} />
        <FormError message={report.failure} />
      </div>
    </Modal>
  );
}
