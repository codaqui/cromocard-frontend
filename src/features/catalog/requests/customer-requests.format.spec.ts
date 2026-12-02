import { describe, expect, it } from 'vitest';

import {
  albumOptionLabel,
  coverAttachedLabel,
  joinDetails,
  photosAttachedLabel,
  requestSubtitle,
  requestTitle,
  timeAgo,
} from './customer-requests.format';
import { COPA_2026, myRequest, SEM_FRANQUIA } from './test/customerRequestFixtures';

const now = new Date('2026-12-01T12:00:00.000Z');
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
const MINUTE = 60 * 1000;

describe('timeAgo', () => {
  it.each([
    [ago(30 * 1000), 'Agora'],
    [ago(MINUTE), 'Há 1 minuto'],
    [ago(5 * MINUTE), 'Há 5 minutos'],
    [ago(60 * MINUTE), 'Há 1 hora'],
    [ago(4 * 60 * MINUTE), 'Há 4 horas'],
    [ago(24 * 60 * MINUTE), 'Há 1 dia'],
    [ago(3 * 24 * 60 * MINUTE), 'Há 3 dias'],
  ])('L19: %s vira "%s"', (date, expected) => {
    expect(timeAgo(date, now)).toBe(expected);
  });
});

describe('linhas de Minhas solicitações (L19)', () => {
  it('mostra o número da carta junto do nome e o álbum com o tempo', () => {
    const request = myRequest({ createdAt: ago(4 * 60 * MINUTE) });

    expect(requestTitle(request)).toBe('Lionel Messi - Golden Ball #GB-10');
    expect(requestSubtitle(request, now)).toBe('Copa do Mundo 2026 • Há 4 horas');
  });

  it('sem álbum usa a franquia; sem nenhum, só o tempo; o álbum sugerido não tem número', () => {
    const avulsa = myRequest({ album: null, category: 'Pokémon', createdAt: ago(MINUTE) });
    const album = myRequest({ type: 'ALBUM', number: null, album: null, category: null });

    expect(requestSubtitle(avulsa, now)).toBe('Pokémon • Há 1 minuto');
    expect(requestSubtitle(album, now)).toBe('Há 4 horas');
    expect(requestTitle(album)).toBe('Lionel Messi - Golden Ball');
  });
});

describe('textos da prévia e da confirmação', () => {
  it('L14: a opção do álbum é "<título> — <editora>", ou só o título', () => {
    expect(albumOptionLabel(COPA_2026)).toBe('Copa do Mundo 2026 — Panini');
    expect(albumOptionLabel(SEM_FRANQUIA)).toBe('Álbum sem franquia');
  });

  it('L16: conta as fotos anexadas', () => {
    expect(photosAttachedLabel(false)).toBe('1 Foto Anexada (Frente)');
    expect(photosAttachedLabel(true)).toBe('2 Fotos Anexadas (Frente e Verso)');
  });

  it('CCD010 L10: diz se a capa do álbum foi anexada', () => {
    expect(coverAttachedLabel(true)).toBe('1 Foto Anexada (Capa)');
    expect(coverAttachedLabel(false)).toBe('Sem foto da capa');
  });

  it('junta os detalhes sem os vazios', () => {
    expect(joinDetails(['Copa do Mundo 2026', null, undefined, 'Futebol'])).toBe(
      'Copa do Mundo 2026 • Futebol',
    );
  });
});
