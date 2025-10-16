import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { eventBus, NotificationEvent, NotificationEventType } from '~/lib/event-bus';

// Configuração para Next.js
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * SSE Stream Endpoint
 * GET /api/notifications/stream
 *
 * Fornece stream de eventos em tempo real para clientes autenticados
 */
export async function GET(request: NextRequest) {
  console.log('[SSE] Nova conexão recebida');

  // 1. Verificar autenticação
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    console.log('[SSE] Conexão rejeitada: token não encontrado');
    return new Response('Unauthorized', { status: 401 });
  }

  console.log('[SSE] Conexão autenticada');

  // 2. Criar ReadableStream para SSE
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      let isAlive = true;

      // Helper para enviar evento SSE
      const sendEvent = (event: NotificationEvent) => {
        if (!isAlive) return;

        try {
          const sseData = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(sseData));
          console.log(`[SSE] Evento enviado: ${event.type}`);
        } catch (error) {
          console.error('[SSE] Erro ao enviar evento:', error);
        }
      };

      // 3. Enviar evento de conexão estabelecida
      sendEvent({
        type: NotificationEventType.HEARTBEAT,
        timestamp: Date.now(),
        data: { message: 'connected' },
      });

      // 4. Subscrever ao evento de novo alerta
      const unsubscribeNewAlert = eventBus.subscribe(NotificationEventType.NEW_ALERT, sendEvent);

      // 5. Subscrever ao heartbeat
      const unsubscribeHeartbeat = eventBus.subscribe(NotificationEventType.HEARTBEAT, sendEvent);

      // 6. Heartbeat para manter conexão viva (30 segundos)
      const heartbeatInterval = setInterval(() => {
        if (!isAlive) {
          clearInterval(heartbeatInterval);
          return;
        }

        try {
          sendEvent({
            type: NotificationEventType.HEARTBEAT,
            timestamp: Date.now(),
            data: { message: 'ping' },
          });
        } catch (error) {
          console.error('[SSE] Erro ao enviar heartbeat:', error);
          clearInterval(heartbeatInterval);
        }
      }, 30000); // 30 segundos

      // 7. Cleanup ao fechar conexão
      request.signal.addEventListener('abort', () => {
        console.log('[SSE] Conexão fechada pelo cliente');
        isAlive = false;
        clearInterval(heartbeatInterval);
        unsubscribeNewAlert();
        unsubscribeHeartbeat();
        controller.close();
      });

      console.log('[SSE] Stream configurado e ativo');
    },
  });

  // 8. Retornar response com headers SSE
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no', // Desabilita buffering do Nginx
    },
  });
}
