import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';
import { Textarea } from '@/components/Textarea/Textarea';

import { useReportProblemForm } from '../../hooks/useReportProblemForm';
import { reportProblemTexts as texts } from '../../orders.labels';
import { PROBLEM_DESCRIPTION_MAX_LENGTH } from '../../orders.schemas';
import styles from './ReportProblemDialog.module.css';

interface ReportProblemDialogProps {
  open: boolean;
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (description: string) => void;
  onCancel: () => void;
}

type ReportProblemContentProps = Omit<ReportProblemDialogProps, 'open'>;

interface ReportProblemActionsProps {
  formId: string;
  isSubmitting: boolean;
  onCancel: () => void;
}

function ReportProblemActions({ formId, isSubmitting, onCancel }: ReportProblemActionsProps) {
  return (
    <div className={styles.actions}>
      <Button variant="secondary" disabled={isSubmitting} onClick={onCancel}>
        {texts.cancel}
      </Button>
      <Button type="submit" form={formId} disabled={isSubmitting}>
        {isSubmitting ? texts.submitting : texts.submit}
      </Button>
    </div>
  );
}

function DescriptionField({ form }: { form: ReturnType<typeof useReportProblemForm> }) {
  return (
    <Textarea
      label={texts.description}
      plainLabel
      hint={texts.counter(form.length, PROBLEM_DESCRIPTION_MAX_LENGTH)}
      maxLength={PROBLEM_DESCRIPTION_MAX_LENGTH}
      error={form.error}
      {...form.field}
    />
  );
}

function ReportProblemContent({ errorMessage, onSubmit, ...actions }: ReportProblemContentProps) {
  const form = useReportProblemForm(onSubmit);
  const formId = useId();
  const messageId = useId();
  return (
    <Modal
      open
      variant="compact"
      size="confirm"
      title={texts.title}
      descriptionId={messageId}
      dismissible={!actions.isSubmitting}
      onClose={actions.onCancel}
      footer={<ReportProblemActions formId={formId} {...actions} />}
    >
      <form id={formId} className={styles.form} noValidate onSubmit={form.submit}>
        <p id={messageId}>{texts.message}</p>
        <DescriptionField form={form} />
        <FormError message={errorMessage} />
      </form>
    </Modal>
  );
}

export function ReportProblemDialog({ open, ...content }: ReportProblemDialogProps) {
  if (!open) return null;
  return <ReportProblemContent {...content} />;
}
