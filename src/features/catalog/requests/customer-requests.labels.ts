import type { CatalogRequestStatus } from './catalog-requests.types';

export const requestPageLabels = {
  home: 'Início',
  albums: 'Álbuns',
  requestSection: 'Solicitar Cadastro',
  previousRequests: 'Minhas Solicitações Anteriores',
  backToAlbums: 'Voltar aos álbuns',
  loadError: 'Não foi possível carregar o formulário. Tente de novo.',
  submit: 'Enviar solicitação',
  submitting: 'Enviando…',
  required: 'OBRIGATÓRIO',
  nameHint: 'Conforme estampado no papel',
  franchise: 'Categoria / Franquia da Coleção',
  tipTitle: 'Dica',
  photosSubtitle: 'Fotos reais aceleram o processo de checagem do comitê de catalogação',
};

export const cardRequestLabels = {
  crumb: 'Nova Carta',
  title: 'Solicitar cadastro da carta',
  intro:
    'Não achou a carta no catálogo? Informe os dados e envie uma foto da frente para a equipe da CromoCard conferir.',
  identificationTitle: 'Identificação Básica da Carta',
  identificationSubtitle: 'Dados que aparecem impressos na carta',
  name: 'Nome Oficial da Carta / Cromo',
  number: 'Número no Set / Edição',
  releaseYear: 'Ano de lançamento',
  album: 'Álbum ou Edição Principal',
  albumPlaceholder: 'Escolha o álbum',
  looseCard: 'Carta avulsa (sem álbum)',
  suggestAlbum: '+ Não encontrou o Álbum? Sugerir Álbum',
  rarity: 'Raridade Estimada',
  rarityPlaceholder: 'Escolha a raridade',
  language: 'Idioma da Carta',
  languagePlaceholder: 'Escolha o idioma',
  photosTitle: 'Fotos e Comprovante Visual',
  tip: 'Use luz difusa e enquadre a carta reta, sem reflexo de flash.',
  front: 'Foto da frente da carta',
  back: 'Foto do verso',
  optional: 'Opcional',
};

/** Textos do frame 1160-29609 (CCD010). */
export const albumRequestLabels = {
  crumb: 'Novo Álbum',
  title: 'Solicitar álbum',
  intro:
    'Não achou o álbum no catálogo? Informe os dados e a equipe da CromoCard analisa o pedido.',
  identificationTitle: 'Identificação do álbum',
  identificationSubtitle: 'Dados que aparecem na capa do álbum',
  name: 'Nome do álbum',
  totalCards: 'Total de cartas',
  year: 'Ano de lançamento',
  publisher: 'Editora ou fabricante',
  referenceUrl: 'Link de referência (opcional)',
  language: 'Idioma do álbum',
  languagePlaceholder: 'Escolha o idioma',
  coverTitle: 'Foto da capa (opcional)',
  tip: 'Use luz difusa e enquadre a capa reta, sem reflexo de flash.',
  cover: 'Foto da capa',
  previewText: 'Veja como o álbum vai aparecer no catálogo depois de aprovado.',
  namePlaceholder: 'Nome do álbum',
};

export const photoFieldLabels = {
  drop: (side: string) => `Arraste a ${side} ou clique`,
  formats: 'JPG, PNG ou WEBP até 4 MB.',
  browse: 'Procurar Arquivo',
  ready: 'Pronto para conferência',
  change: 'Alterar Foto',
  sending: 'Enviando…',
  wrongType: 'Envie uma imagem JPG, PNG ou WEBP.',
  tooLarge: 'A foto passa de 4 MB. Envie uma imagem de até 4 MB.',
};

export const previewLabels = {
  title: 'Prévia no catálogo',
  text: 'Veja como a carta vai aparecer no catálogo depois de aprovada.',
  looseCard: 'CARTA AVULSA',
  namePlaceholder: 'Nome da carta',
  noPhoto: 'Sem foto',
};

export const myRequestsLabels = {
  title: 'Minhas solicitações',
  seeAll: 'Ver todas',
  empty: 'Você ainda não fez nenhuma solicitação.',
};

export const helpLabels = {
  title: 'Dúvidas no cadastro?',
  text: 'Veja a Central de ajuda.',
  action: 'Ver ajuda',
};

export const sentLabels = {
  title: 'Solicitação enviada',
  text: 'A equipe da CromoCard vai analisar o pedido e avisar você pela notificação.',
  status: 'Status',
  anotherCard: 'Solicitar Outra Carta',
  track: (total: number) => `Acompanhar Solicitações (${total})`,
  anotherAlbum: 'Solicitar outro álbum',
  trackAlbum: (total: number) => `Acompanhar solicitações (${total})`,
  doubt: 'Ficou com dúvida?',
  help: 'Central de ajuda',
};

export const requestStatusLabels: Record<CatalogRequestStatus, string> = {
  PENDING: 'Em análise',
  APPROVED: 'Aprovado',
  REJECTED: 'Recusado',
};
