import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';
import { TextField } from '@/components/TextField/TextField';
import { VisuallyHidden } from '@/components/VisuallyHidden/VisuallyHidden';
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

function ReasonOptions({ report }: { report: ProfileReportForm }) {
  const { form } = report;
  return (
    <fieldset className={styles.reasons}>
      <legend>
        <VisuallyHidden>{texts.reasons}</VisuallyHidden>
      </legend>
      {PROFILE_REPORT_REASONS.map((reason) => (
        <label key={reason} className={styles.option}>
          <input
            type="radio"
            value={reason}
            className={styles.radio}
            {...form.register('reason')}
          />
          <span className={styles.optionLabel}>{reason}</span>
        </label>
      ))}
      <FormError message={form.formState.errors.reason?.message} />
    </fieldset>
  );
}

interface FormParts {
  report: ProfileReportForm;
  formId: string;
}

function Footer({ report, formId, onClose }: FormParts & { onClose: () => void }) {
  return (
    <>
      <Button variant="secondary" className={styles.action} onClick={onClose}>
        {texts.cancel}
      </Button>
      <Button
        type="submit"
        form={formId}
        variant="danger"
        className={cn(styles.action, styles.send)}
        disabled={report.pending}
      >
        {texts.submit}
      </Button>
    </>
  );
}

function ReportForm({ report, formId }: FormParts) {
  return (
    <form
      id={formId}
      className={styles.body}
      noValidate
      onSubmit={(event) => void report.submit(event)}
    >
      <ReasonOptions report={report} />
      <TextField
        label={texts.description}
        maxLength={PROFILE_REPORT_DESCRIPTION_MAX_LENGTH}
        className={styles.details}
        {...report.form.register('description')}
      />
      <FormError message={report.failure} />
    </form>
  );
}

export function ReportProfileDialog({ profile, onClose, onDone }: ReportProfileDialogProps) {
  const report = useProfileReportForm(profile.id, onDone);
  const formId = useId();
  return (
    <Modal
      open
      variant="outlined"
      title={texts.title(profile.username)}
      subtitle={texts.subtitle}
      onClose={onClose}
      footer={<Footer report={report} formId={formId} onClose={onClose} />}
    >
      <ReportForm report={report} formId={formId} />
    </Modal>
  );
}
