import { describe, expect, it } from 'vitest';

import { displayUrlOf, networkShareUrl, sharedAlbumUrl } from './album-share.links';

const URL = 'https://cromocard.com.br/u/elisa.raras/albuns/copa';

describe('sharedAlbumUrl', () => {
  it('R4: monta o link público do álbum com a origem do site', () => {
    expect(sharedAlbumUrl('https://cromocard.com.br', 'elisa.raras', 'copa')).toBe(URL);
  });
});

describe('displayUrlOf', () => {
  it('R4: mostra o link sem o protocolo, como no Figma', () => {
    expect(displayUrlOf(URL)).toBe('cromocard.com.br/u/elisa.raras/albuns/copa');
    expect(displayUrlOf('http://localhost:5173/u/a/albuns/b')).toBe('localhost:5173/u/a/albuns/b');
  });
});

describe('networkShareUrl', () => {
  it('CA3: cada rede recebe o link do álbum na URL de compartilhamento dela', () => {
    const encoded = encodeURIComponent(URL);

    expect(networkShareUrl('whatsapp', URL)).toBe(`https://wa.me/?text=${encoded}`);
    expect(networkShareUrl('x', URL)).toBe(`https://twitter.com/intent/tweet?url=${encoded}`);
    expect(networkShareUrl('facebook', URL)).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
    );
  });
});
