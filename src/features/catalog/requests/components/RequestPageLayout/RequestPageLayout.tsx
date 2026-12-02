import type { ReactNode } from 'react';

import { useMyCatalogRequests } from '../../customer-requests.queries';
import type { SentSummary } from '../../customer-requests.types';
import { MyRequestsPanel } from '../MyRequestsPanel/MyRequestsPanel';
import { RequestHelpCard } from '../RequestHelpCard/RequestHelpCard';
import { RequestPageHeader } from '../RequestPageHeader/RequestPageHeader';
import { RequestPreview, type RequestPreviewProps } from '../RequestPreview/RequestPreview';
import { type RequestSentActions, RequestSentDialog } from '../RequestSentDialog/RequestSentDialog';
import styles from './RequestPageLayout.module.css';

export interface RequestPageTexts {
  crumb: string;
  title: string;
  intro: string;
}

interface RequestPageLayoutProps {
  texts: RequestPageTexts;
  form: ReactNode;
  preview: RequestPreviewProps;
  /** O resumo da confirmação, depois do envio; `null` enquanto o cliente preenche. */
  sent: SentSummary | null;
  sentActions: RequestSentActions;
}

function RequestSide({ preview }: Pick<RequestPageLayoutProps, 'preview'>) {
  const mine = useMyCatalogRequests();
  return (
    <div className={styles.side}>
      <RequestPreview {...preview} />
      <MyRequestsPanel requests={mine.data?.data ?? []} />
      <RequestHelpCard />
    </div>
  );
}

interface RequestContentProps extends Pick<RequestPageLayoutProps, 'texts' | 'form' | 'preview'> {
  total?: number;
  isSent: boolean;
}

function RequestContent({ texts, form, preview, total, isSent }: RequestContentProps) {
  return (
    <div className={styles.content} inert={isSent} data-blurred={isSent}>
      <RequestPageHeader
        crumb={texts.crumb}
        title={texts.title}
        intro={texts.intro}
        total={total}
      />
      <div className={styles.layout}>
        {form}
        <RequestSide preview={preview} />
      </div>
    </div>
  );
}

/**
 * A página de solicitação, igual para carta (CCD023, frame 1160-24389) e álbum (CCD010, frame 1160-29609):
 * caminho, formulário, prévia, minhas solicitações e a confirmação sobre o formulário desfocado.
 */
export function RequestPageLayout({ sent, sentActions, ...content }: RequestPageLayoutProps) {
  const total = useMyCatalogRequests().data?.meta.total;
  return (
    <div className={styles.page}>
      <RequestContent {...content} total={total} isSent={sent !== null} />
      {sent && <RequestSentDialog summary={sent} total={total} {...sentActions} />}
    </div>
  );
}
