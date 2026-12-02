import { DELETE_CONFIRMATION_WORD } from '../../users.labels';
import type { DeleteMeInput } from '../../users.types';

/** "EXCLUIR" vai como `confirmation` (conta Google); o resto, como a senha atual (CCD052, L2). */
export function toDeleteMeInput(confirmation: string): DeleteMeInput {
  return confirmation === DELETE_CONFIRMATION_WORD ? { confirmation } : { password: confirmation };
}
