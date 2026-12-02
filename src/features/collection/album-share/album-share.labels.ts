const plural = (count: number, singular: string, many: string) => (count === 1 ? singular : many);

/** Modal "Compartilhar progresso do álbum" (frame 1160-25301) e o alerta do álbum vazio (1160-26693). */
export const albumShareTexts = {
  title: 'COMPARTILHAR PROGRESSO DO ÁLBUM',
  heading: 'Mostre o andamento da sua coleção para a comunidade',
  description:
    'Gere o cartão para as redes sociais, compartilhe o link do álbum ou mostre o QR Code.',
  linkTitle: 'LINK PÚBLICO DO ÁLBUM / CHECKLIST',
  linkLabel: 'Link público do álbum',
  copy: 'Copiar Link',
  copied: 'Link copiado',
  copyFailed: 'Não foi possível copiar o link. Copie direto do campo.',
  linkNotice: 'Qualquer pessoa com o link vê o progresso do álbum.',
  networksLabel: 'Compartilhar nas redes',
  networks: { whatsapp: 'WhatsApp', x: 'X', facebook: 'Facebook' },
  downloadImage: 'Baixar imagem',
  imageFailed: 'Não foi possível gerar a imagem. Tente novamente.',
  nativeShare: 'Compartilhar Link Público',
  close: 'Fechar',
  qrTitle: 'QR Code Rápido',
  qrDescription: 'Escaneamento em encontros e ligas.',
  qrExpand: 'Ampliar QR',
  qrImage: (title: string) => `QR Code do link do álbum ${title}`,
  optionsTitle: 'OPÇÕES DE VISIBILIDADE DO CHECKLIST',
  autosaved: 'Salvo automaticamente',
  saveFailed: 'Não foi possível salvar. Tente novamente.',
  showMissing: 'Mostrar as cartas faltantes na página do link',
  showMissingHint: (missing: number) =>
    plural(
      missing,
      'Lista a carta que falta para completar o álbum.',
      `Lista as ${missing} cartas que faltam para completar o álbum.`,
    ),
  privateCollection: 'Ligue Coleção pública para compartilhar',
  privateCollectionAction: 'Ir para Configurações',
  usernameRequired: 'Defina um nome de usuário no Perfil para compartilhar',
  usernameRequiredAction: 'Ir para o Perfil',
  loadFailed: 'Não foi possível carregar o progresso do álbum.',
  emptyTitle: 'Compartilhar um álbum vazio?',
  emptyMessage: (title: string) =>
    `O álbum "${title}" ainda está em 0%: nenhuma carta foi marcada como possuo. Quer compartilhar mesmo assim?`,
  emptyCancel: 'Cancelar',
  emptyConfirm: 'Compartilhar mesmo assim',
} as const;

/** O cartão do progresso, igual no modal, na imagem e na página do link (R3, R14, R15). */
export const shareCardTexts = {
  official: 'ÁLBUM OFICIAL',
  brand: 'CromoCard',
  collector: (username: string) => `Colecionador: @${username}`,
  estimatedValue: 'VALOR ESTIMADO',
  completed: (percentage: number) => `${percentage}% Concluído`,
  ofTotal: (owned: number, total: number) =>
    `(${owned} de ${total} ${plural(total, 'carta', 'cartas')})`,
  remaining: (missing: number) =>
    plural(missing, 'Falta 1 carta para completar', `Faltam ${missing} cartas para completar`),
  unavailable: 'Progresso indisponível',
  ownedTitle: 'NO ÁLBUM',
  owned: (owned: number, percentage?: number) =>
    percentage === undefined ? `${owned} no álbum` : `${owned} no álbum (${percentage}%)`,
  missingTitle: 'FALTANTES',
  missing: (missing: number) => plural(missing, '1 faltante', `${missing} faltantes`),
  extraTitle: 'REPETIDAS',
  extra: (extra: number) => plural(extra, '1 repetida', `${extra} repetidas`),
  highlightsTitle: 'DESTAQUES DA COLEÇÃO NO CARD',
  highlightsCount: (count: number) =>
    plural(count, '1 carta em destaque', `${count} cartas em destaque`),
  cardNumber: (number: string) => `Nº ${number}`,
  updated: (when: string) => `Atualizado ${when}`,
} as const;

/** A página pública do link do álbum (R9, L10), sem frame no Figma. */
export const sharedAlbumTexts = {
  eyebrow: 'PROGRESSO DO ÁLBUM',
  missingTitle: 'CARTAS FALTANTES',
  missingCount: (missing: number) =>
    plural(missing, '1 carta para completar', `${missing} cartas para completar`),
  noMissing: 'Nenhuma carta faltando: o álbum está completo.',
  notFoundTitle: 'Álbum não encontrado',
  notFoundMessage: 'O link não existe ou a coleção não está pública.',
  loadFailed: 'Não foi possível carregar o progresso do álbum.',
} as const;
