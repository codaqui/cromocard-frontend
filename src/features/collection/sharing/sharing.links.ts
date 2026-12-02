import { sharedCollectionPathFor } from '@/routes/paths';

import type { ShareNetwork } from './sharing.types';

const networkUrls: Record<ShareNetwork, (url: string) => string> = {
  whatsapp: (url) => `https://wa.me/?${new URLSearchParams({ text: url }).toString()}`,
  x: (url) => `https://twitter.com/intent/tweet?${new URLSearchParams({ url }).toString()}`,
  facebook: (url) =>
    `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url }).toString()}`,
};

/** Link completo da coleção, com a origem real do site: é o que se copia e o que vai para as redes. */
export function shareUrlOf(username: string, origin: string): string {
  return `${origin}${sharedCollectionPathFor(username)}`;
}

/** O campo mostra o endereço sem o protocolo, como o Figma ("cromocard.com.br/u/<nome>"). */
export function displayUrlOf(url: string): string {
  return url.replace(/^https?:\/\//, '');
}

export function networkShareUrl(network: ShareNetwork, url: string): string {
  return networkUrls[network](url);
}
