import { useState } from 'react';

import { FormError } from '@/components/FormError/FormError';
import { Modal } from '@/components/Modal/Modal';

import { muteConfirmLabels, mutePauseNotice, mutePeriodLabels } from '../../group-mute.labels';
import { MUTE_PERIODS, type MutePeriod } from '../../group-mute.types';
import { MuteDialogActions } from '../MuteDialogActions/MuteDialogActions';
import styles from './MuteGroupDialog.module.css';

export interface MuteGroupDialogProps {
  groupName: string;
  isSubmitting: boolean;
  errorMessage?: string;
  onClose: () => void;
  onConfirm: (period: MutePeriod) => void;
}

const DEFAULT_PERIOD: MutePeriod = 'EIGHT_HOURS';

interface PeriodOptionsProps {
  selected: MutePeriod;
  onSelect: (period: MutePeriod) => void;
}

function PeriodOptions({ selected, onSelect }: PeriodOptionsProps) {
  return (
    <fieldset className={styles.periods}>
      <legend className={styles.legend}>Silenciar por</legend>
      {MUTE_PERIODS.map((period) => (
        <label key={period} className={styles.option} data-selected={period === selected}>
          <input
            type="radio"
            name="mute-period"
            value={period}
            checked={period === selected}
            onChange={() => onSelect(period)}
          />
          {mutePeriodLabels[period]}
        </label>
      ))}
    </fieldset>
  );
}

const DIALOG_LAYOUT = {
  open: true,
  icon: 'notificationsOff',
  size: 'narrow',
  variant: 'dense',
} as const;

export function MuteGroupDialog(props: MuteGroupDialogProps) {
  const [period, setPeriod] = useState<MutePeriod>(DEFAULT_PERIOD);
  const footer = (
    <MuteDialogActions
      confirmLabel={muteConfirmLabels[period]}
      isSubmitting={props.isSubmitting}
      onCancel={props.onClose}
      onConfirm={() => props.onConfirm(period)}
    />
  );
  return (
    <Modal
      {...DIALOG_LAYOUT}
      title="Silenciar grupo"
      subtitle={props.groupName}
      onClose={props.onClose}
      footer={footer}
    >
      <PeriodOptions selected={period} onSelect={setPeriod} />
      <p className={styles.notice}>{mutePauseNotice(period, new Date())}</p>
      <FormError message={props.errorMessage} />
    </Modal>
  );
}
