import { useState } from 'react';

import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';

import { albumPreviewOf, albumSentSummaryOf } from '../../album-request.summary';
import { AlbumRequestForm } from '../../components/AlbumRequestForm/AlbumRequestForm';
import { RequestPageLayout } from '../../components/RequestPageLayout/RequestPageLayout';
import {
  albumRequestLabels as labels,
  requestPageLabels,
  sentLabels,
} from '../../customer-requests.labels';
import { useCreateCatalogRequest, useRequestOptions } from '../../customer-requests.queries';
import type { RequestOptions, SentSummary } from '../../customer-requests.types';
import { useAlbumRequestForm } from '../../hooks/useAlbumRequestForm';

const PREVIEW_TEXTS = { description: labels.previewText, namePlaceholder: labels.namePlaceholder };
const SENT_TEXTS = { anotherLabel: sentLabels.anotherAlbum, trackLabel: sentLabels.trackAlbum };

function useAlbumRequest(options: RequestOptions) {
  const create = useCreateCatalogRequest();
  const [sent, setSent] = useState<SentSummary | null>(null);
  const form = useAlbumRequestForm({
    onSubmit: (data, values) =>
      create.mutate(
        { type: 'ALBUM', data },
        { onSuccess: () => setSent(albumSentSummaryOf(values, options)) },
      ),
  });
  const requestAnother = () => {
    form.reset();
    create.reset();
    setSent(null);
  };
  const preview = { ...PREVIEW_TEXTS, item: albumPreviewOf(form.values, options) };
  return { form, create, sent, preview, sentActions: { ...SENT_TEXTS, onAnother: requestAnother } };
}

function AlbumRequestContent({ options }: { options: RequestOptions }) {
  const { form, create, ...page } = useAlbumRequest(options);
  return (
    <RequestPageLayout
      texts={labels}
      form={
        <AlbumRequestForm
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

/** "Solicitar álbum" (CCD010): formulário, prévia, minhas solicitações e confirmação (frame 1160-29609). */
export function AlbumRequestPage() {
  const { data, isPending } = useRequestOptions();
  if (isPending) return <LoadingState />;
  if (!data) return <ErrorState message={requestPageLabels.loadError} />;
  return <AlbumRequestContent options={data} />;
}
