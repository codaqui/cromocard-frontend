import type { BadgeTone } from '@/components/Badge/Badge';
import type { IconName } from '@/components/Icon/icon-paths';
import type { SelectOption } from '@/components/Select/Select';
import { USER_ROLES, type UserRole } from '@/types/authenticated-user';
import type { SellerVerificationStatus } from '@/types/seller-verification';

import type { AdminAction, UserStatus, UserSummary } from './users.types';

export const roleLabels: Record<UserRole, string> = {
  CUSTOMER: 'Cliente',
  SELLER: 'Vendedor',
  ADMIN: 'Administrador',
};

export const roleSelectOptions: SelectOption[] = USER_ROLES.map((role) => ({
  value: role,
  label: roleLabels[role],
}));

export const roleTones: Record<UserRole, BadgeTone> = {
  CUSTOMER: 'neutral',
  SELLER: 'warning',
  ADMIN: 'info',
};

export const statusLabels: Record<UserStatus, string> = {
  ACTIVE: 'Ativo',
  SUSPENDED: 'Suspenso',
  BLOCKED: 'Bloqueado',
};

export const statusTones: Record<UserStatus, BadgeTone> = {
  ACTIVE: 'success',
  SUSPENDED: 'warning',
  BLOCKED: 'danger',
};

const UNDER_ANALYSIS_STATUSES: SellerVerificationStatus[] = ['UNDER_REVIEW', 'PENDING'];

export function showsUnderAnalysisBadge(user: UserSummary): boolean {
  if (user.role !== 'SELLER' || !user.verificationStatus) return false;
  return UNDER_ANALYSIS_STATUSES.includes(user.verificationStatus);
}

export interface ToggleStatusCopy {
  label: string;
  icon: IconName;
}

export function toggleStatusCopyFor(status: UserStatus): ToggleStatusCopy {
  return status === 'ACTIVE'
    ? { label: 'Suspender', icon: 'pause' }
    : { label: 'Reativar', icon: 'playArrow' };
}

export const userActionMessages = {
  created: (email: string, sendActivation: boolean) =>
    sendActivation
      ? `Usuário cadastrado com sucesso. O link de ativação foi enviado para ${email}.`
      : 'Usuário cadastrado com sucesso.',
  updated: 'Usuário atualizado com sucesso.',
  warned: 'Advertência registrada com sucesso.',
  suspended: 'Usuário suspenso com sucesso.',
  blocked: 'Usuário banido com sucesso.',
  reactivated: 'Usuário reativado com sucesso.',
  removed: 'Usuário excluído com sucesso.',
  activationResent: 'Link de ativação reenviado com sucesso.',
} as const;

export const adminActionLabels: Record<AdminAction, string> = {
  USER_CREATED: 'Usuário cadastrado',
  USER_UPDATED: 'Dados editados',
  USER_WARNED: 'Usuário advertido',
  USER_SUSPENDED: 'Usuário suspenso',
  USER_BLOCKED: 'Usuário banido',
  USER_REACTIVATED: 'Usuário reativado',
  USER_DELETED: 'Usuário excluído',
  USER_SELF_DELETED: 'Conta excluída pelo próprio usuário',
  USER_ACTIVATION_RESENT: 'Link de ativação reenviado',
};

export function warningsLabel(count: number): string {
  return count === 1 ? '1 advertência anterior' : `${count} advertências anteriores`;
}

export type SanctionType = 'WARN' | 'SUSPEND' | 'BLOCK';

export const sanctionLabels: Record<SanctionType, { title: string; description: string }> = {
  WARN: {
    title: 'Advertir',
    description:
      'Soma uma advertência e avisa o usuário por notificação. Advertências não suspendem sozinhas.',
  },
  SUSPEND: {
    title: 'Suspender temporariamente',
    description: 'O status vira Suspenso até o fim do prazo e as sessões abertas são encerradas.',
  },
  BLOCK: {
    title: 'Banir definitivamente',
    description:
      'O status vira Bloqueado, as sessões são encerradas e o usuário não consegue mais entrar.',
  },
};

/** Textos neutros do bloco e do modal "Excluir conta" (CCD052, R2, R3 e L3), até o frame ser refeito. */
export const deleteAccountTexts = {
  sectionTitle: 'Excluir conta',
  sectionDescription:
    'Sua conta é desativada e some da plataforma. Você pode reativá-la entrando de novo com o mesmo e-mail.',
  openButton: 'Excluir minha conta',
  dialogEyebrow: 'Excluir conta',
  dialogTitle: 'Excluir sua conta?',
  consequences:
    'Sua conta é desativada e some da plataforma. Para voltar, entre de novo com o mesmo e-mail e reative.',
  effects:
    'Seu perfil, sua coleção e seus anúncios deixam de aparecer, os anúncios ativos são encerrados e você sai de todos os dispositivos.',
  securityBadge: 'Autenticação de Segurança',
  confirmationLabel: 'Para confirmar, digite EXCLUIR ou insira sua senha atual:',
  confirmationPlaceholder: 'Digite EXCLUIR para autorizar o encerramento',
  awareLabel: 'Entendi o que acontece com a minha conta.',
  confirmButton: 'Confirmar Exclusão da Conta',
  cancelButton: 'Cancelar',
  confirmationRequired: 'Confirme a exclusão com a sua senha atual ou digitando EXCLUIR.',
} as const;

/** "EXCLUIR" vai como `confirmation` (conta Google); qualquer outro texto, como a senha atual (L2). */
export const DELETE_CONFIRMATION_WORD = 'EXCLUIR';
