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
};

export const cardRequestLabels = {
  crumb: 'Nova Carta',
  title: 'Solicitar cadastro da carta',
  intro:
    'Não achou a carta no catálogo? Informe os dados e envie uma foto da frente para a equipe da CromoCard conferir.',
  identificationTitle: 'Identificação Básica da Carta',
  identificationSubtitle: 'Dados que aparecem impressos na carta',
  required: 'OBRIGATÓRIO',
  name: 'Nome Oficial da Carta / Cromo',
  nameHint: 'Conforme estampado no papel',
  number: 'Número no Set / Edição',
  releaseYear: 'Ano de lançamento',
  album: 'Álbum ou Edição Principal',
  albumPlaceholder: 'Escolha o álbum',
  looseCard: 'Carta avulsa (sem álbum)',
  suggestAlbum: '+ Não encontrou o Álbum? Sugerir Álbum',
  franchise: 'Categoria / Franquia da Coleção',
  rarity: 'Raridade Estimada',
  rarityPlaceholder: 'Escolha a raridade',
  language: 'Idioma da Carta',
  languagePlaceholder: 'Escolha o idioma',
  photosTitle: 'Fotos e Comprovante Visual',
  photosSubtitle: 'Fotos reais aceleram o processo de checagem do comitê de catalogação',
  tipTitle: 'Dica',
  tip: 'Use luz difusa e enquadre a carta reta, sem reflexo de flash.',
  front: 'Foto da frente da carta',
  back: 'Foto do verso',
  optional: 'Opcional',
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
  doubt: 'Ficou com dúvida?',
  help: 'Central de ajuda',
};

export const requestStatusLabels: Record<CatalogRequestStatus, string> = {
  PENDING: 'Em análise',
  APPROVED: 'Aprovado',
  REJECTED: 'Recusado',
};
