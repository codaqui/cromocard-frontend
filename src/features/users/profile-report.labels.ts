export const PROFILE_REPORT_REASONS = [
  'Perfil falso ou bot',
  'Tentativa de golpe',
  'Conteúdo ofensivo no perfil',
  'Outro motivo',
] as const;
export const PROFILE_REPORT_DESCRIPTION_MAX_LENGTH = 500;

export const profileReportTexts = {
  title: (username: string) => `Denunciar @${username}`,
  subtitle: 'A denúncia é sigilosa: a pessoa não sabe quem denunciou.',
  reasons: 'Motivo da denúncia',
  description: 'DETALHES (OPCIONAL)',
  cancel: 'Cancelar',
  submit: 'Enviar denúncia',
  reasonRequired: 'Escolha um motivo para enviar a denúncia.',
  descriptionTooLong: `Escreva os detalhes em até ${PROFILE_REPORT_DESCRIPTION_MAX_LENGTH} caracteres.`,
  done: 'Denúncia enviada',
  doneDetail:
    'Obrigado por avisar. Nossa equipe vai analisar o perfil, e a pessoa não sabe quem denunciou.',
  alreadyReported: 'Você já denunciou este perfil. A moderação está analisando.',
  failure: 'Não foi possível enviar a denúncia. Tente de novo.',
} as const;
