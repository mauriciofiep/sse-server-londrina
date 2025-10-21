import { createHash } from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { eventBus, NotificationEvent, NotificationEventType } from '~/lib/event-bus';
import { logger } from '~/lib/logger';

// Configuração para Next.js
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Armazena sessões ativas e callbacks de unsubscribe
interface SSESession {
  token: string; // Token original para validação
  unsubscribeNewAlert: () => void;
  unsubscribeHeartbeat: () => void;
  cleanupTimeout?: NodeJS.Timeout;
  lastActivity: number;
}

// Usar globalThis para persistir Map através de HMR (Hot Module Replacement)
// Em desenvolvimento, Next.js pode recriar o módulo, mas globalThis persiste
const globalForSessions = globalThis as unknown as {
  sseSessions: Map<string, SSESession> | undefined;
  sseCleanupInterval: NodeJS.Timeout | undefined;
};

const activeSessions: Map<string, SSESession> =
  globalForSessions.sseSessions ?? new Map<string, SSESession>();

// Salvar referência global
globalForSessions.sseSessions = activeSessions;

logger.debug('[SSE] 🌍 Map inicializado. Sessões existentes:', activeSessions.size);

// Função para gerar session ID estável baseado no token
function generateSessionId(token: string): string {
  // Criar hash MD5 do token (sempre gera o mesmo ID para o mesmo token)
  // Remove espaços e normaliza antes de fazer hash
  return createHash('md5').update(token.trim()).digest('hex').substring(0, 16);
}

// Limpeza periódica de sessões inativas (a cada 5 minutos)
// ⚠️ IMPORTANTE: Só criar se ainda não existe (evita múltiplos intervalos durante HMR)
if (!globalForSessions.sseCleanupInterval) {
  logger.info('[SSE] 🧹 Inicializando limpeza periódica de sessões inativas');
  globalForSessions.sseCleanupInterval = setInterval(
    () => {
      const now = Date.now();
      const timeout = 5 * 60 * 1000; // 5 minutos

      let cleanedCount = 0;
      for (const [sessionId, session] of Array.from(activeSessions.entries())) {
        if (now - session.lastActivity > timeout && !session.cleanupTimeout) {
          logger.info('[SSE] 🧹 Removendo sessão inativa:', sessionId.substring(0, 12) + '...');
          session.unsubscribeNewAlert();
          session.unsubscribeHeartbeat();
          activeSessions.delete(sessionId);
          cleanedCount++;
        }
      }

      if (cleanedCount > 0) {
        logger.info(
          `[SSE] 🧹 Limpeza concluída: ${cleanedCount} sessões removidas. Restantes: ${activeSessions.size}`,
        );
      }
    },
    5 * 60 * 1000,
  );
}

/**
 * SSE Stream Endpoint
 * GET /api/notifications/stream
 *
 * Fornece stream de eventos em tempo real para clientes autenticados
 */
export async function GET(request: NextRequest) {
  logger.info('[SSE] 🔌 Nova conexão recebida');

  // 1. Verificar autenticação
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    logger.warn('[SSE] ❌ Conexão rejeitada: token não encontrado');
    return new Response('Unauthorized', { status: 401 });
  }

  // Gerar session ID estável baseado no token
  const sessionId = generateSessionId(token);
  const sessionIdPreview = sessionId.substring(0, 12) + '...';

  logger.debug('[SSE] 🔑 Session ID:', sessionIdPreview);
  logger.debug('[SSE] 📊 Sessões ativas:', activeSessions.size);

  // Verificar se já existe uma sessão ativa
  let session = activeSessions.get(sessionId);
  let isReconnection = false;

  logger.debug('[SSE] 🔍 Verificando sessão existente...');
  logger.debug('[SSE] 📦 Map contém sessionId?', activeSessions.has(sessionId));

  if (session) {
    // Validar que o token ainda é o mesmo
    if (session.token === token) {
      logger.info('[SSE] ✅ Reconexão detectada para sessão:', sessionIdPreview);

      // Cancelar cleanup pendente
      if (session.cleanupTimeout) {
        clearTimeout(session.cleanupTimeout);
        session.cleanupTimeout = undefined;
      }

      // Atualizar última atividade
      session.lastActivity = Date.now();
      isReconnection = true;
    } else {
      logger.warn('[SSE] ⚠️ Token mudou - limpando sessão antiga:', sessionIdPreview);
      // Token mudou - limpar sessão antiga
      session.unsubscribeNewAlert();
      session.unsubscribeHeartbeat();
      activeSessions.delete(sessionId);
      session = undefined;
      isReconnection = false;
    }
  } else {
    logger.info('[SSE] 🆕 Nova sessão criada:', sessionIdPreview);
  }

  // 2. Criar ReadableStream para SSE
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      let isAlive = true;

      // Helper para enviar evento SSE
      const sendEvent = (event: NotificationEvent) => {
        if (!isAlive) return;

        try {
          const sseData = `event: ${event.type}\ndata: ${JSON.stringify(event)}\nid: ${Date.now()}\n\n`;
          controller.enqueue(encoder.encode(sseData));
          logger.debug(`[SSE] 📤 Evento enviado: ${event.type} para sessão: ${sessionIdPreview}`);
        } catch (error) {
          logger.error('[SSE] ❌ Erro ao enviar evento:', error);
          isAlive = false;
        }
      };

      // 3. Enviar evento de conexão estabelecida
      sendEvent({
        type: NotificationEventType.HEARTBEAT,
        timestamp: Date.now(),
        data: {
          message: 'connected',
          sessionId: sessionIdPreview,
          isReconnection,
        },
      });

      // 4 & 5. Subscrever aos eventos
      // ⚠️ CRÍTICO: SEMPRE criar novos listeners com o sendEvent desta stream
      // Se reutilizássemos, os listeners antigos apontariam para controller fechado
      logger.debug('[SSE] 🎯 Criando novos listeners para sessão:', sessionIdPreview);

      // Se é reconexão, remover listeners antigos primeiro
      if (isReconnection && session) {
        logger.debug('[SSE] 🗑️ Removendo listeners antigos antes de criar novos');
        session.unsubscribeNewAlert();
        session.unsubscribeHeartbeat();
      }

      // Wrapper que mantém referência ao sendEvent correto desta stream
      const wrapSendEvent = (event: NotificationEvent) => {
        logger.debug(`[SSE] 📨 EventBus → Sessão ${sessionIdPreview}: ${event.type}`);
        sendEvent(event);
      };

      // Criar novos listeners
      const unsubscribeNewAlert = eventBus.subscribe(
        NotificationEventType.NEW_ALERT,
        wrapSendEvent,
      );
      const unsubscribeHeartbeat = eventBus.subscribe(
        NotificationEventType.HEARTBEAT,
        wrapSendEvent,
      );

      // Atualizar ou criar sessão
      session = {
        token,
        unsubscribeNewAlert,
        unsubscribeHeartbeat,
        lastActivity: Date.now(),
      };
      activeSessions.set(sessionId, session);
      logger.debug('[SSE] ✅ Sessão salva/atualizada no Map. Total:', activeSessions.size);

      // 6. Enviar eventos recentes do buffer para cliente que reconectou
      // Busca eventos dos últimos 30 segundos (cobre reconexões rápidas)
      const recentEvents = eventBus.getRecentEvents(30000); // 30 segundos
      if (recentEvents.length > 0) {
        setTimeout(() => {
          if (!isAlive) return;

          logger.debug(`[SSE] Enviando ${recentEvents.length} eventos recentes para novo cliente`);

          // Enviar eventos em ordem cronológica
          recentEvents.forEach((event) => {
            const eventData = event.data as { id?: number };
            logger.debug('[SSE] Reenviando evento do buffer:', {
              type: event.type,
              alertId: eventData.id,
              timestamp: event.timestamp,
            });
            sendEvent(event);
          });
        }, 100); // 100ms de delay para garantir que cliente registrou listeners
      } else {
        logger.debug('[SSE] Nenhum evento recente no buffer para enviar');
      }

      // 7. Heartbeat para manter conexão viva (30 segundos)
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
          logger.error('[SSE] Erro ao enviar heartbeat:', error);
          clearInterval(heartbeatInterval);
        }
      }, 30000); // 30 segundos

      // 8. Cleanup ao fechar conexão (com debounce de 15s)
      const cleanup = () => {
        logger.info(`[SSE] 🔌 Conexão fechada para sessão: ${sessionIdPreview}`);
        isAlive = false;
        clearInterval(heartbeatInterval);

        try {
          controller.close();
        } catch {
          // Ignorar erro se já estiver fechado
        }

        // Buscar sessão atualizada
        const currentSession = activeSessions.get(sessionId);

        if (currentSession) {
          logger.debug(`[SSE] ⏰ Agendando cleanup em 15s para sessão: ${sessionIdPreview}`);

          // Aumentar debounce para 15 segundos (mais tempo para navegações lentas)
          currentSession.cleanupTimeout = setTimeout(() => {
            logger.info(`[SSE] 🧹 Executando cleanup para sessão: ${sessionIdPreview}`);

            const sessionToCleanup = activeSessions.get(sessionId);
            if (sessionToCleanup) {
              logger.debug(`[SSE] 🗑️ Removendo listeners do EventBus...`);
              sessionToCleanup.unsubscribeNewAlert();
              sessionToCleanup.unsubscribeHeartbeat();
              activeSessions.delete(sessionId);
              logger.info(
                `[SSE] ✅ Sessão ${sessionIdPreview} removida. Restantes: ${activeSessions.size}`,
              );
            } else {
              logger.debug(`[SSE] ⚠️ Sessão já foi removida (reconexão bem-sucedida)`);
            }
          }, 15000); // 15 segundos de debounce
        } else {
          logger.warn(`[SSE] ⚠️ Sessão não encontrada no cleanup: ${sessionIdPreview}`);
        }
      };

      // Registrar cleanup em abort
      request.signal.addEventListener('abort', cleanup);

      logger.debug(`[SSE] ✅ Stream configurado para sessão: ${sessionIdPreview}`);
      logger.debug('[SSE] 📊 Total de sessões ativas:', activeSessions.size);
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
