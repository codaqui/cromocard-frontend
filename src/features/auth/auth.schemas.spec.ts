import { describe, expect, it } from 'vitest';

import { changePasswordSchema, registerSchema } from './auth.schemas';

const valid = {
  name: 'Ana',
  email: ' Ana@CromoCard.dev ',
  role: 'CUSTOMER',
  password: 'Senha@Forte1',
  confirmPassword: 'Senha@Forte1',
  termsAccepted: true,
};

function messagesOf(input: object): string[] {
  const result = registerSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('registerSchema', () => {
  it('aceita os dados válidos com o e-mail normalizado', () => {
    expect(registerSchema.parse(valid).email).toBe('ana@cromocard.dev');
  });

  it('recusa senha fraca com a mesma regra do backend', () => {
    expect(messagesOf({ ...valid, password: 'senhafraca', confirmPassword: 'senhafraca' })).toEqual(
      ['A senha precisa ter pelo menos um número', 'A senha precisa ter pelo menos um símbolo'],
    );
  });

  it('recusa confirmação diferente da senha', () => {
    expect(messagesOf({ ...valid, confirmPassword: 'Outra@Senha1' })).toEqual([
      'As senhas não são iguais',
    ]);
  });

  it('recusa ADMIN e termos não aceitos', () => {
    expect(messagesOf({ ...valid, role: 'ADMIN', termsAccepted: false })).toEqual([
      'Escolha Cliente ou Vendedor',
      'Aceite os termos de uso para criar a conta',
    ]);
  });
});

describe('changePasswordSchema', () => {
  const change = {
    currentPassword: 'Senha@Atual1',
    newPassword: 'Senha@Nova12',
    confirmPassword: 'Senha@Nova12',
  };
  const issuesOf = (input: object) => {
    const result = changePasswordSchema.safeParse(input);
    return result.success ? [] : result.error.issues.map((issue) => issue.message);
  };

  it('aceita a troca válida', () => {
    expect(changePasswordSchema.parse(change)).toEqual(change);
  });

  it('CA5: recusa "abc12345" e a confirmação diferente, como o backend', () => {
    expect(issuesOf({ ...change, newPassword: 'abc12345', confirmPassword: 'abc12345' })).toEqual([
      'A senha precisa ter pelo menos um símbolo',
    ]);
    expect(issuesOf({ ...change, confirmPassword: 'Outra@Senha1' })).toEqual([
      'A confirmação precisa ser igual à nova senha',
    ]);
  });
});
