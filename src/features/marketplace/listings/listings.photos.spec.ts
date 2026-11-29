import { describe, expect, it } from 'vitest';

import {
  INITIAL_PHOTO_SLOTS,
  isAcceptedPhoto,
  MAX_LISTING_PHOTOS,
  photoSlotCount,
  withoutPhotoAt,
  withPhotoAt,
} from './listings.photos';

const file = (type: string, size = 10) => new File([new Uint8Array(size)], 'foto', { type });

describe('listings.photos', () => {
  it('L1: começa com 2 espaços e abre mais um a cada foto, até 4', () => {
    expect(photoSlotCount(0)).toBe(INITIAL_PHOTO_SLOTS);
    expect(photoSlotCount(1)).toBe(2);
    expect(photoSlotCount(2)).toBe(3);
    expect(photoSlotCount(4)).toBe(MAX_LISTING_PHOTOS);
  });

  it('R8: grava a foto no espaço escolhido, sem buracos e sem passar de 4', () => {
    expect(withPhotoAt([], 1, 'verso')).toEqual(['verso']);
    expect(withPhotoAt(['a', 'b'], 1, 'novo')).toEqual(['a', 'novo']);
    expect(withPhotoAt(['a', 'b', 'c', 'd'], 4, 'e')).toEqual(['a', 'b', 'c', 'd']);
  });

  it('R8: remover uma foto mantém a ordem das outras', () => {
    expect(withoutPhotoAt(['a', 'b', 'c'], 1)).toEqual(['a', 'c']);
  });

  it('CA6: aceita PNG, JPG e WEBP de até 4 MB e recusa o resto', () => {
    expect(isAcceptedPhoto(file('image/webp'))).toBe(true);
    expect(isAcceptedPhoto(file('application/pdf'))).toBe(false);
    expect(isAcceptedPhoto(file('image/png', 4 * 1024 * 1024 + 1))).toBe(false);
  });
});
