import { type CardRequestFormValues, LOOSE_CARD } from './card-request.schemas';
import { albumOptionLabel, joinDetails, photosAttachedLabel } from './customer-requests.format';
import { previewLabels } from './customer-requests.labels';
import type {
  CardRequestOptions,
  NamedOption,
  PreviewItem,
  SentSummary,
} from './customer-requests.types';

type PartialValues = Partial<CardRequestFormValues>;

const nameIn = (items: NamedOption[], id?: string) =>
  items.find((item) => item.id === id)?.name ?? null;

const yearOf = (year?: string) => (year && /^\d{4}$/.test(year) ? Number(year) : null);

function franchiseOf(values: PartialValues, options: CardRequestOptions) {
  const album = options.albums.find(({ id }) => id === values.albumId);
  return album?.franchise?.name ?? nameIn(options.categories, values.categoryId);
}

/** O que a "Prévia no catálogo" mostra enquanto o cliente digita (CCD023, R13 e L14). */
export function cardPreviewOf(values: PartialValues, options: CardRequestOptions): PreviewItem {
  const album = options.albums.find(({ id }) => id === values.albumId);
  const looseCard = values.albumId === LOOSE_CARD;
  return {
    eyebrow: album?.publisher ?? album?.title ?? (looseCard ? previewLabels.looseCard : ''),
    year: yearOf(values.releaseYear),
    imageUrl: values.frontImageUrl ?? '',
    footnote: nameIn(options.rarities, values.rarityId),
    name: values.name?.trim() ?? '',
    details: joinDetails([album?.title, franchiseOf(values, options)]),
  };
}

/** O resumo da confirmação "Solicitação enviada" (CCD023, R8, L15 e L16). */
export function cardSentSummaryOf(
  values: CardRequestFormValues,
  options: CardRequestOptions,
): SentSummary {
  const preview = cardPreviewOf(values, options);
  const album = options.albums.find(({ id }) => id === values.albumId);
  const franchise = franchiseOf(values, options) ?? '';
  const chips = [nameIn(options.languages, values.languageId), franchise, `#${values.number}`];
  return {
    ...preview,
    franchise,
    details: joinDetails([album && albumOptionLabel(album), preview.year?.toString()]),
    chips: chips.filter((chip): chip is string => Boolean(chip)),
    photosLabel: photosAttachedLabel(Boolean(values.backImageUrl)),
  };
}
