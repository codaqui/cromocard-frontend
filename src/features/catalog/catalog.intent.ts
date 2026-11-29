import type { CardSaveIntent } from './catalog.schemas';

export const SAVE_INTENT_ATTRIBUTE = 'data-intent';

export const draftIntentProps = { [SAVE_INTENT_ATTRIBUTE]: 'DRAFT' satisfies CardSaveIntent };

export function intentOfSubmitter(submitter: HTMLElement | null): CardSaveIntent {
  return submitter?.getAttribute(SAVE_INTENT_ATTRIBUTE) === 'DRAFT' ? 'DRAFT' : 'ACTIVE';
}
