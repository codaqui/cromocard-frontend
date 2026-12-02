export type AuthTab = 'login' | 'register';

import type { SIGN_UP_ROLES } from './auth.schemas';

export type SignUpRole = (typeof SIGN_UP_ROLES)[number];

export const signUpRoleLabels: Record<SignUpRole, { title: string; description: string }> = {
  CUSTOMER: { title: 'Cliente', description: 'Organizo e troco minha coleção' },
  SELLER: { title: 'Vendedor', description: 'Também vendo cartas na plataforma' },
};

export const authTabLabels: Record<AuthTab, string> = {
  login: 'Fazer Login',
  register: 'Criar Conta',
};

export const accountSecurityTexts = {
  title: 'Conta e segurança',
  passwordLabel: 'Senha',
  changePassword: 'Alterar senha',
  googleLinked: 'Conta vinculada ao Google',
  loadError: 'Não foi possível carregar a senha da conta.',
  dialogTitle: 'Alterar senha',
  rule: 'Use pelo menos 8 caracteres, com letra, número e símbolo.',
  currentPassword: 'SENHA ATUAL',
  currentPasswordIncorrect: 'Senha atual • senha atual incorreta',
  newPassword: 'NOVA SENHA',
  confirmPassword: 'CONFIRMAR NOVA SENHA',
  cancel: 'Cancelar',
  submit: 'Alterar senha',
  submitting: 'Alterando…',
  changed: 'Senha alterada',
  changedDetail: 'Use a senha nova no próximo login.',
};
