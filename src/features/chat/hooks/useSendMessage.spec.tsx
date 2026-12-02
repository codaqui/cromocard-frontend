import { type InfiniteData, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { chatKeys } from '../chat.queries';
import type { MessagesPage } from '../chat.types';
import { message } from '@/test/chat/chat-fixtures';
import { createFakeSocket, type FakeSocket } from '@/test/chat/fake-socket';
import { SendMessageError, useSendMessage } from './useSendMessage';

let socket: FakeSocket;
vi.mock('@/lib/socket', () => ({ connectSocket: () => socket }));

function setup() {
  const queryClient = new QueryClient();
  queryClient.setQueryData<InfiniteData<MessagesPage>>(chatKeys.messages('c-elisa'), {
    pages: [{ data: [], meta: { nextCursor: null } }],
    pageParams: [undefined],
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useSendMessage(), { wrapper });
  return { send: result.current, queryClient };
}

describe('useSendMessage (R18)', () => {
  beforeEach(() => {
    socket = createFakeSocket();
  });

  it('CA16: envia pelo socket e põe a mensagem gravada no fim da conversa', async () => {
    const sent = message({ id: 'm9', content: 'Combinado' });
    socket.emitWithAck.mockResolvedValue({ data: sent });
    const { send, queryClient } = setup();

    await expect(send('c-elisa', 'Combinado')).resolves.toEqual(sent);

    expect(socket.emitWithAck).toHaveBeenCalledWith('message:send', {
      conversationId: 'c-elisa',
      content: 'Combinado',
    });
    const data = queryClient.getQueryData<InfiniteData<MessagesPage>>(chatKeys.messages('c-elisa'));
    expect(data?.pages[0]?.data).toEqual([sent]);
  });

  it('CA16: recusa com a mensagem do servidor quando a gravação falha', async () => {
    socket.emitWithAck.mockResolvedValue({
      error: 'CONVERSATION_NOT_FOUND',
      message: 'Conversa não encontrada',
    });
    const { send } = setup();

    await expect(send('c-elisa', 'Oi')).rejects.toThrow('Conversa não encontrada');
  });

  it('R7 e R17: com o contato bloqueado, recarrega as conversas para trocar o campo pelo aviso', async () => {
    socket.emitWithAck.mockResolvedValue({
      error: 'CONTACT_BLOCKED',
      message: 'Contato bloqueado',
    });
    const { send, queryClient } = setup();
    const refresh = vi.spyOn(queryClient, 'invalidateQueries');

    await expect(send('c-elisa', 'Oi')).rejects.toThrow('Contato bloqueado');

    expect(refresh).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: chatKeys.conversations() }),
    );
  });

  it('não recarrega as conversas por outro erro de envio', async () => {
    socket.emitWithAck.mockResolvedValue({ error: 'CONVERSATION_NOT_FOUND', message: 'x' });
    const { send, queryClient } = setup();
    const refresh = vi.spyOn(queryClient, 'invalidateQueries');

    await expect(send('c-elisa', 'Oi')).rejects.toThrow();

    expect(refresh).not.toHaveBeenCalled();
  });

  it('CCD045 CA1: envia a resposta com a mensagem citada', async () => {
    socket.emitWithAck.mockResolvedValue({ data: message({ id: 'm9' }) });
    const { send } = setup();

    await send('c-elisa', 'Quero sim', 'm1');

    expect(socket.emitWithAck).toHaveBeenCalledWith('message:send', {
      conversationId: 'c-elisa',
      content: 'Quero sim',
      replyToId: 'm1',
    });
  });

  it('CCD045 CA4: a recusa leva o código do servidor', async () => {
    socket.emitWithAck.mockResolvedValue({
      error: 'REPLY_TARGET_UNAVAILABLE',
      message: 'A mensagem que você está respondendo não está mais disponível.',
    });
    const { send } = setup();

    const failure = await send('c-elisa', 'Oi', 'm1').catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(SendMessageError);
    expect(failure).toMatchObject({ code: 'REPLY_TARGET_UNAVAILABLE' });
  });
});
