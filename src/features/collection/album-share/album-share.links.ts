import { sharedAlbumPathFor } from '@/routes/paths';

import type { ShareNetwork } from './album-share.types';

const networkUrls: Record<ShareNetwork, (url: string) => string> = {
  whatsapp: (url) => `https://wa.me/?${new URLSearchParams({ text: url }).toString()}`,
  x: (url) => `https://twitter.com/intent/tweet?${new URLSearchParams({ url }).toString()}`,
  facebook: (url) =>
    `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url }).toString()}`,
};

export const shareNetworks: ShareNetwork[] = ['whatsapp', 'x', 'facebook'];

/** O link público do álbum com a origem real do site (R4, L6): é o que se copia, vira QR e vai para as redes. */
export function sharedAlbumUrl(origin: string, username: string, albumId: string): string {
  return `${origin}${sharedAlbumPathFor(username, albumId)}`;
}

/** O campo mostra o endereço sem o protocolo, como o Figma ("cromocard.com.br/u/<nome>/albuns/…"). */
export function displayUrlOf(url: string): string {
  return url.replace(/^https?:\/\//, '');
}

/** O link de compartilhamento de cada rede, aberto numa nova aba, sem SDK (R5, L2). */
export function networkShareUrl(network: ShareNetwork, url: string): string {
  return networkUrls[network](url);
}
