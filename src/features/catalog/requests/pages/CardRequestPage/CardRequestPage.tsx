import { useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';

import { cardPreviewOf, cardSentSummaryOf } from '../../card-request.summary';
import { CardRequestForm } from '../../components/CardRequestForm/CardRequestForm';
import { MyRequestsPanel } from '../../components/MyRequestsPanel/MyRequestsPanel';
import { RequestHelpCard } from '../../components/RequestHelpCard/RequestHelpCard';
import { RequestPageHeader } from '../../components/RequestPageHeader/RequestPageHeader';
import { RequestPreview } from '../../components/RequestPreview/RequestPreview';
import { RequestSentDialog } from '../../components/RequestSentDialog/RequestSentDialog';
import {
  cardRequestLabels as labels,
  previewLabels,
  requestPageLabels,
  sentLabels,
} from '../../customer-requests.labels';
import {
  useCreateCatalogRequest,
  useMyCatalogRequests,
  useRequestOptions,
} from '../../customer-requests.queries';
import type { CardRequestOptions, SentSummary } from '../../customer-requests.types';
import {
  type CardRequestForm as CardRequestFormApi,
  useCardRequestForm,
} from '../../hooks/useCardRequestForm';
import styles from './CardRequestPage.module.css';

function useCardRequest(options: CardRequestOptions) {
  const create = useCreateCatalogRequest();
  const [sent, setSent] = useState<SentSummary | null>(null);
  const form = useCardRequestForm({
    options,
    onSubmit: (data, values) =>
      create.mutate(
        { type: 'CARD', data },
        { onSuccess: () => setSent(cardSentSummaryOf(values, options)) },
      ),
  });
  const requestAnother = () => {
    form.reset();
    create.reset();
    setSent(null);
  };
  return { form, create, sent, requestAnother };
}

function RequestSide({ form, options }: { form: CardRequestFormApi; options: CardRequestOptions }) {
  const mine = useMyCatalogRequests();
  return (
    <div className={styles.side}>
      <RequestPreview description={previewLabels.text} item={cardPreviewOf(form.values, options)} />
      <MyRequestsPanel requests={mine.data?.data ?? []} />
      <RequestHelpCard />
    </div>
  );
}

type CardRequest = ReturnType<typeof useCardRequest>;

interface CardRequestMainProps {
  request: CardRequest;
  options: CardRequestOptions;
  total?: number;
}

function CardRequestMain({
  request: { form, create, sent },
  options,
  total,
}: CardRequestMainProps) {
  return (
    <div className={styles.content} inert={sent !== null} data-blurred={sent !== null}>
      <RequestPageHeader
        crumb={labels.crumb}
        title={labels.title}
        intro={labels.intro}
        total={total}
      />
      <div className={styles.layout}>
        <CardRequestForm
          form={form}
          options={options}
          isSubmitting={create.isPending}
          errorMessage={create.error?.message}
        />
        <RequestSide form={form} options={options} />
      </div>
    </div>
  );
}

function CardRequestContent({ options }: { options: CardRequestOptions }) {
  const request = useCardRequest(options);
  const total = useMyCatalogRequests().data?.meta.total;

  return (
    <div className={styles.page}>
      <CardRequestMain request={request} options={options} total={total} />
      {request.sent && (
        <RequestSentDialog
          summary={request.sent}
          total={total}
          anotherLabel={sentLabels.anotherCard}
          onAnother={request.requestAnother}
        />
      )}
    </div>
  );
}

/** "Solicitar cadastro da carta" (CCD023): formulário, prévia, minhas solicitações e confirmação. */
export function CardRequestPage() {
  const { data, isPending } = useRequestOptions();
  if (isPending) return <LoadingState />;
  if (!data) return <ErrorState message={requestPageLabels.loadError} />;
  return <CardRequestContent options={data} />;
}
