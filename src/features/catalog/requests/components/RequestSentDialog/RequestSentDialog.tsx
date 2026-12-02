import { type Ref, useEffect, useId, useRef } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/Button/Button';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { requestStatusLabels, sentLabels as labels } from '../../customer-requests.labels';
import type { SentSummary } from '../../customer-requests.types';
import { PreviewCard } from '../RequestPreview/RequestPreview';
import styles from './RequestSentDialog.module.css';

export interface RequestSentActions {
  /** "Solicitar Outra Carta" ou "Solicitar outro álbum". */
  anotherLabel: string;
  /** "Acompanhar Solicitações (n)" (carta) ou "Acompanhar solicitações (n)" (álbum, CCD010, L10). */
  trackLabel: (total: number) => string;
  onAnother: () => void;
}

interface RequestSentDialogProps extends RequestSentActions {
  summary: SentSummary;
  total?: number;
}

function SentHeader({ titleId, ref }: { titleId: string; ref: Ref<HTMLHeadingElement> }) {
  return (
    <header className={styles.header}>
      <span className={styles.statusIcon}>
        <Icon name="checkCircle" size={28} />
      </span>
      <div>
        <h2 ref={ref} id={titleId} className={styles.title} tabIndex={-1}>
          {labels.title}
        </h2>
        <p className={styles.text}>{labels.text}</p>
      </div>
    </header>
  );
}

function SentMedia({ summary }: { summary: SentSummary }) {
  return (
    <div className={styles.media}>
      <PreviewCard item={{ ...summary, footnote: null }} />
      <span className={styles.photos}>
        <Icon name="addPhoto" size={14} />
        {summary.photosLabel}
      </span>
    </div>
  );
}

function SentStatus() {
  return (
    <div className={styles.status}>
      <span className={styles.statusRow}>
        <Icon name="pendingOutline" size={16} />
        {labels.status}
        <strong>{requestStatusLabels.PENDING}</strong>
      </span>
      <span className={styles.progress} aria-hidden="true" />
    </div>
  );
}

function SentSummaryCard({ summary }: { summary: SentSummary }) {
  return (
    <div className={styles.summary}>
      <SentMedia summary={summary} />
      <div className={styles.details}>
        <span className={styles.eyebrow}>{summary.franchise}</span>
        <strong className={styles.name}>{summary.name}</strong>
        <span className={styles.subtitle}>{summary.details}</span>
        <ul className={styles.chips}>
          {summary.chips.map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>
        <SentStatus />
      </div>
    </div>
  );
}

function SentActions({
  total,
  anotherLabel,
  trackLabel,
  onAnother,
}: Omit<RequestSentDialogProps, 'summary'>) {
  return (
    <div className={styles.actions}>
      <Button variant="secondary" onClick={onAnother}>
        <Icon name="addCircle" size={18} />
        {anotherLabel}
      </Button>
      <ButtonLink to={paths.myCatalogRequests} className={styles.track}>
        <Icon name="checkCircleOutline" size={18} />
        {trackLabel(total ?? 0)}
      </ButtonLink>
    </div>
  );
}

function SentHelp() {
  return (
    <p className={styles.help}>
      <Icon name="headsetMic" size={16} />
      {labels.doubt}
      <Link to={paths.help} className={styles.helpLink}>
        {labels.help}
      </Link>
    </p>
  );
}

/** Confirmação "Solicitação enviada" sobre o formulário desfocado (CCD023, R8, R9; CCD010, R7; frame 1160-24932). */
export function RequestSentDialog({ summary, ...actions }: RequestSentDialogProps) {
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className={styles.overlay}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={styles.panel}>
        <SentHeader titleId={titleId} ref={titleRef} />
        <SentSummaryCard summary={summary} />
        <SentActions {...actions} />
        <SentHelp />
      </div>
    </div>
  );
}
