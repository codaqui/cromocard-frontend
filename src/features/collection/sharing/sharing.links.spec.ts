import { describe, expect, it } from 'vitest';

import { displayUrlOf, networkShareUrl, shareUrlOf } from './sharing.links';

const URL_ANA = 'https://cromocard.com.br/u/ana.colecionadora';

describe('sharing.links', () => {
  it('R3: o link da coleção é /u/<nome de usuário> na origem real do site', () => {
    expect(shareUrlOf('ana.colecionadora', 'https://cromocard.com.br')).toBe(URL_ANA);
    expect(shareUrlOf('ana', 'http://localhost:5189')).toBe('http://localhost:5189/u/ana');
  });

  it('R4: o campo mostra o endereço sem o protocolo, como o Figma', () => {
    expect(displayUrlOf(URL_ANA)).toBe('cromocard.com.br/u/ana.colecionadora');
    expect(displayUrlOf('http://localhost:5189/u/ana')).toBe('localhost:5189/u/ana');
  });

  it('CA4: WhatsApp abre o wa.me com o link já preenchido', () => {
    const url = new URL(networkShareUrl('whatsapp', URL_ANA));

    expect(url.origin + url.pathname).toBe('https://wa.me/');
    expect(url.searchParams.get('text')).toBe(URL_ANA);
  });

  it('R6: X e Facebook abrem os links de compartilhamento de cada rede, sem SDK', () => {
    const x = new URL(networkShareUrl('x', URL_ANA));
    const facebook = new URL(networkShareUrl('facebook', URL_ANA));

    expect(x.origin + x.pathname).toBe('https://twitter.com/intent/tweet');
    expect(x.searchParams.get('url')).toBe(URL_ANA);
    expect(facebook.origin + facebook.pathname).toBe('https://www.facebook.com/sharer/sharer.php');
    expect(facebook.searchParams.get('u')).toBe(URL_ANA);
  });
});
