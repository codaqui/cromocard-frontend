import { formatPercent } from '../collection.format';
import { albumsLabels } from '../collection.labels';
import type { ShareNetwork } from './sharing.types';

export { statusLabelOf, statusTones } from '../collection.labels';

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const sharingLabels = {
  title: 'Compartilhar coleção',
  subtitle: 'Envie o link da sua coleção para outras pessoas verem seus álbuns e cartas.',
  collectionOf: (username: string) => `Coleção de @${username}`,
  yourCollection: 'Sua coleção',
  totals: (albums: number, cards: number, extraCopies: number) =>
    [
      plural(albums, 'álbum', 'álbuns'),
      plural(cards, 'carta', 'cartas'),
      plural(extraCopies, 'repetida', 'repetidas'),
    ].join(' • '),
  albumProgress: (title: string, percent: string) => `${title} ${percent}`,
  publicLink: 'Link público',
  linkField: 'Link público da coleção',
  copy: 'Copiar link',
  copied: 'Link copiado',
  copyFailed: 'Não foi possível copiar o link.',
  imageFailed: 'Não foi possível gerar a imagem.',
  shareOn: 'Compartilhar em',
  downloadImage: 'Baixar imagem',
  publicCollection: 'Coleção pública',
  publicHint: 'Desligada, o link deixa de funcionar. Você muda isso também em Configurações.',
  privateWarning: 'Ligue Coleção pública para compartilhar',
  usernameRequired: 'Defina um nome de usuário no Perfil para compartilhar sua coleção.',
  goToProfile: 'Ir para o Perfil',
  close: 'Fechar',
  imageFileName: (username: string) => `colecao-${username}.png`,
};

export const networkLabels: Record<ShareNetwork, string> = {
  whatsapp: 'WhatsApp',
  x: 'X',
  facebook: 'Facebook',
};

export const sharedPageLabels = {
  totals: (albums: number, cards: number) =>
    [plural(albums, 'álbum', 'álbuns'), plural(cards, 'carta', 'cartas')].join(' • '),
  albumsOf: (username: string, count: number) => `Álbuns de ${username} (${count})`,
  privateTitle: 'Coleção privada',
  privateMessage: (username: string) =>
    `${username} deixou a coleção privada. Os álbuns aparecem quando ela voltar a ser pública.`,
  notFoundTitle: 'Perfil não encontrado',
  notFoundMessage: 'Confira o nome de usuário do link.',
  noAlbums: 'A coleção ainda não tem álbuns.',
  viewCards: 'Ver cartas',
  cardsOf: (title: string) => `Cartas de ${title}`,
  noCards: 'Este álbum ainda não tem cartas cadastradas.',
};

export const sharedAlbumLabels = {
  cardsOf: albumsLabels.cardsOf,
  completed: (progressPercentage: number) =>
    albumsLabels.completed(formatPercent(progressPercentage)),
};
