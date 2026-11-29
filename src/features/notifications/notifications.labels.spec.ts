import { describe, expect, it } from 'vitest';

import { notificationsTexts, typeLabelOf } from './notifications.labels';

describe('typeLabelOf', () => {
  it.each([
    { type: 'GLOBAL', label: 'Aviso da plataforma', action: 'Ver' },
    { type: 'NEW_MESSAGE', label: 'Nova mensagem', action: 'Responder' },
    { type: 'CATALOG_REQUEST', label: 'Solicitação ao catálogo', action: 'Ver no Catálogo' },
    { type: 'SELLER_PENDING', label: 'Cadastro de vendedor', action: 'Ver cadastro' },
    { type: 'SELLER_REVIEW', label: 'Cadastro de vendedor', action: 'Ver cadastro' },
    { type: 'USER_WARNED', label: 'Advertência', action: 'Ver' },
  ])('$type vira "$label"', ({ type, label, action }) => {
    expect(typeLabelOf(type)).toEqual({ label, action });
  });

  it('tipo novo que o site ainda não conhece aparece como "Aviso"', () => {
    expect(typeLabelOf('ORDER_SHIPPED')).toEqual({ label: 'Aviso', action: 'Ver' });
  });
});

describe('notificationsTexts.markedAsRead', () => {
  it('CA4: diz quantas foram marcadas, no singular e no plural', () => {
    expect(notificationsTexts.markedAsRead(1)).toBe('1 notificação marcada como lida');
    expect(notificationsTexts.markedAsRead(5)).toBe('5 notificações marcadas como lidas');
  });
});

describe('contagens no singular e no plural', () => {
  it('uma notificação fica no singular', () => {
    expect(notificationsTexts.unread(1)).toBe('1 Não Lida');
    expect(notificationsTexts.bellNew(1)).toBe('1 nova');
    expect(notificationsTexts.bellLabel(1)).toBe('Notificações, 1 não lida');
  });

  it('zero ou mais de uma fica no plural', () => {
    expect(notificationsTexts.unread(0)).toBe('0 Não Lidas');
    expect(notificationsTexts.bellNew(3)).toBe('3 novas');
    expect(notificationsTexts.bellLabel(3)).toBe('Notificações, 3 não lidas');
  });
});

describe('notificationsTexts.saved', () => {
  it('CA12 (CCD056): mostra o total de itens salvos, no singular e no plural', () => {
    expect(notificationsTexts.saved(1)).toBe('1 Item Salvo');
    expect(notificationsTexts.saved(28)).toBe('28 Itens Salvos');
    expect(notificationsTexts.saved()).toBe('Itens Salvos');
  });
});
