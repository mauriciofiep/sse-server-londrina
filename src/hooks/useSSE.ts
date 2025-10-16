import { useEffect, useRef, useState } from 'react';
import { NotificationEvent, NotificationEventType } from '~/lib/event-bus';

export type SSEStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

interface UseSSEReturn {
  status: SSEStatus;
  lastEvent: NotificationEvent | null;
  error: string | null;
}

/**
 * Hook para gerenciar conexão SSE (Server-Sent Events)
 *
 * @param url - URL do endpoint SSE (ex: /api/notifications/stream)
 * @param enabled - Se false, não conecta (útil para desabilitar SSE)
 * @returns Estado da conexão, último evento recebido e erro
 *
 * @example
 * const { status, lastEvent } = useSSE('/api/notifications/stream');
 *
 * useEffect(() => {
 *   if (lastEvent?.type === 'new-alert') {
 *     console.log('Novo alerta:', lastEvent.data);
 *   }
 * }, [lastEvent]);
 */
export function useSSE(url: string, enabled = true): UseSSEReturn {
  const [status, setStatus] = useState<SSEStatus>('disconnected');
  const [lastEvent, setLastEvent] = useState<NotificationEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Se SSE está desabilitado, não conectar
    if (!enabled) {
      console.log('[useSSE] SSE desabilitado via prop enabled=false');
      return;
    }

    // Verificar se SSE está habilitado via env
    const useSSE = process.env.NEXT_PUBLIC_USE_SSE === 'true';
    if (!useSSE) {
      console.log('[useSSE] SSE desabilitado via NEXT_PUBLIC_USE_SSE');
      setStatus('disconnected');
      return;
    }

    console.log('[useSSE] Iniciando conexão SSE:', url);
    setStatus('connecting');
    setError(null);

    // Criar conexão EventSource
    const eventSource = new EventSource(url, {
      withCredentials: true, // Envia cookies (autenticação)
    });

    eventSourceRef.current = eventSource;

    // Handler: Conexão estabelecida
    eventSource.onopen = () => {
      console.log('[useSSE] Conexão estabelecida');
      setStatus('connected');
      setError(null);
    };

    // Handler: Evento de novo alerta
    eventSource.addEventListener(NotificationEventType.NEW_ALERT, (event: MessageEvent) => {
      try {
        const data: NotificationEvent = JSON.parse(event.data);
        console.log('[useSSE] Evento new-alert recebido:', data);
        setLastEvent(data);
      } catch (err) {
        console.error('[useSSE] Erro ao parsear evento new-alert:', err);
      }
    });

    // Handler: Heartbeat (keep-alive)
    eventSource.addEventListener(NotificationEventType.HEARTBEAT, (event: MessageEvent) => {
      try {
        JSON.parse(event.data); // Valida JSON sem usar variável
        console.log('[useSSE] Heartbeat recebido');
        // Não atualiza lastEvent para heartbeat (apenas para new-alert)
        // Mas podemos atualizar status para confirmar que está vivo
        setStatus('connected');
      } catch (err) {
        console.error('[useSSE] Erro ao parsear heartbeat:', err);
      }
    });

    // Handler: Erro de conexão
    eventSource.onerror = (event) => {
      console.error('[useSSE] Erro na conexão SSE:', event);

      // Se a conexão foi fechada, EventSource tenta reconectar automaticamente
      // Mas vamos atualizar o status para mostrar ao usuário
      setStatus('error');
      setError('Erro na conexão SSE. Tentando reconectar...');

      // EventSource já reconecta automaticamente, mas vamos adicionar um timeout
      // para resetar o estado após um tempo
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      reconnectTimeoutRef.current = setTimeout(() => {
        if (eventSourceRef.current?.readyState === EventSource.CONNECTING) {
          setStatus('connecting');
        }
      }, 3000);
    };

    // Cleanup ao desmontar componente
    return () => {
      console.log('[useSSE] Fechando conexão SSE');

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      setStatus('disconnected');
    };
  }, [url, enabled]);

  return { status, lastEvent, error };
}
