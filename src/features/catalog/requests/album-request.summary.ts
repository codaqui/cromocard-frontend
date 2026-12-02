import type { AlbumRequestFormValues } from './album-request.schemas';
import { coverAttachedLabel, joinDetails } from './customer-requests.format';
import type { PreviewItem, RequestOptions, SentSummary } from './customer-requests.types';

type PartialValues = Partial<AlbumRequestFormValues>;

const yearOf = (year?: string) => (year && /^\d{4}$/.test(year.trim()) ? Number(year) : null);

const franchiseOf = (values: PartialValues, options: RequestOptions) =>
  options.categories.find(({ id }) => id === values.categoryId)?.name ?? null;

const languageOf = (values: PartialValues, options: RequestOptions) =>
  options.languages.find(({ code }) => code === values.languageCode)?.name ?? null;

const totalCardsOf = (total?: string) => (total?.trim() ? `${total.trim()} cartas` : null);

/** A "Prévia no catálogo" do álbum: capa, nome, editora e franquia, sem preço (CCD010, R12, L7). */
export function albumPreviewOf(values: PartialValues, options: RequestOptions): PreviewItem {
  const publisher = values.publisher?.trim() ?? '';
  return {
    eyebrow: publisher,
    year: yearOf(values.year),
    imageUrl: values.coverUrl ?? '',
    footnote: null,
    name: values.title?.trim() ?? '',
    details: joinDetails([publisher, franchiseOf(values, options)]),
  };
}

/** O resumo da confirmação do álbum, no layout do sucesso da carta (CCD010, R7, L10). */
export function albumSentSummaryOf(
  values: AlbumRequestFormValues,
  options: RequestOptions,
): SentSummary {
  const preview = albumPreviewOf(values, options);
  const franchise = franchiseOf(values, options) ?? '';
  const chips = [languageOf(values, options), franchise, totalCardsOf(values.totalCards)];
  return {
    ...preview,
    franchise,
    details: joinDetails([preview.eyebrow, preview.year?.toString()]),
    chips: chips.filter((chip): chip is string => Boolean(chip)),
    photosLabel: coverAttachedLabel(Boolean(values.coverUrl)),
  };
}
