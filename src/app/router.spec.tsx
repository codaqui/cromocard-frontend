import { isValidElement } from 'react';
import { matchRoutes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { RequireAuth } from '@/routes/guards/RequireAuth';
import { RequireRole } from '@/routes/guards/RequireRole';

import { router } from './router';

function match(pathname: string) {
  return matchRoutes(router.routes, pathname) ?? [];
}

function leafPath(pathname: string) {
  return match(pathname).at(-1)?.route.path;
}

function requiresLogin(pathname: string) {
  return match(pathname).some(
    ({ route }) => isValidElement(route.element) && route.element.type === RequireAuth,
  );
}

function rolesAllowedAt(pathname: string) {
  const guard = match(pathname).find(
    ({ route }) => isValidElement(route.element) && route.element.type === RequireRole,
  );
  return (guard?.route.element as { props: { role: unknown } } | undefined)?.props.role;
}

describe('router', () => {
  it('CCD053 L1: a central e as Configurações aceitam só cliente e vendedor; o ADMIN vai ao BackOffice', () => {
    expect(rolesAllowedAt('/notificacoes')).toEqual(['CUSTOMER', 'SELLER']);
    expect(rolesAllowedAt('/configuracoes')).toEqual(['CUSTOMER', 'SELLER']);
  });

  it('CCD013 R1: o detalhe do álbum aceita só cliente e vendedor; o ADMIN vai ao BackOffice', () => {
    expect(leafPath('/albuns/copa')).toBe('/albuns/:id');
    expect(rolesAllowedAt('/albuns/copa')).toEqual(['CUSTOMER', 'SELLER']);
  });

  it('CCD007 R1: o Início aceita só cliente e vendedor; o ADMIN vai ao BackOffice', () => {
    expect(leafPath('/inicio')).toBe('/inicio');
    expect(rolesAllowedAt('/inicio')).toEqual(['CUSTOMER', 'SELLER']);
  });

  it('R1: o perfil da carta é público', () => {
    expect(leafPath('/cartas/c1')).toBe('/cartas/:id');
    expect(requiresLogin('/cartas/c1')).toBe(false);
  });

  it('R9: Ver anúncio leva à página pública do anúncio', () => {
    expect(leafPath('/anuncios/a1')).toBe('/anuncios/:id');
    expect(requiresLogin('/anuncios/a1')).toBe(false);
  });
});
