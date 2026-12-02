import { useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';

import { cardPreviewOf, cardSentSummaryOf } from '../../card-request.summary';
import { CardRequestForm } from '../../components/CardRequestForm/CardRequestForm';
import { RequestPageLayout } from '../../components/RequestPageLayout/RequestPageLayout';
import {
  cardRequestLabels as labels,
  previewLabels,
  requestPageLabels,
  sentLabels,
} from '../../customer-requests.labels';
import { useCreateCatalogRequest, useRequestOptions } from '../../customer-requests.queries';
import type { RequestOptions, SentSummary } from '../../customer-requests.types';
import { useCardRequestForm } from '../../hooks/useCardRequestForm';

const PREVIEW_TEXTS = {
  description: previewLabels.text,
  namePlaceholder: previewLabels.namePlaceholder,
};
const SENT_TEXTS = { anotherLabel: sentLabels.anotherCard, trackLabel: sentLabels.track };

function useCardRequest(options: RequestOptions) {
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
  const preview = { ...PREVIEW_TEXTS, item: cardPreviewOf(form.values, options) };
  return { form, create, sent, preview, sentActions: { ...SENT_TEXTS, onAnother: requestAnother } };
}

function CardRequestContent({ options }: { options: RequestOptions }) {
  const { form, create, ...page } = useCardRequest(options);
  return (
    <RequestPageLayout
      texts={labels}
      form={
        <CardRequestForm
          form={form}
          options={options}
          isSubmitting={create.isPending}
          errorMessage={create.error?.message}
        />
      }
      {...page}
    />
  );
}

/** "Solicitar cadastro da carta" (CCD023): formulário, prévia, minhas solicitações e confirmação. */
export function CardRequestPage() {
  const { data, isPending } = useRequestOptions();
  if (isPending) return <LoadingState />;
  if (!data) return <ErrorState message={requestPageLabels.loadError} />;
  return <CardRequestContent options={data} />;
}
