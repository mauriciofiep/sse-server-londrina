'use client';

import { useEffect, useState } from 'react';
import { logger } from '~/lib/logger';
import { sseService, SSEStatus } from '~/services/sse-service';

// Re-exportar SSEStatus para outros módulos
export type { SSEStatus } from '~/services/sse-service';

export interface NotificationEvent {
  type: string;
  timestamp: number;
  data: unknown;
}

export interface UseSSEReturn {
  status: SSEStatus;
  lastEvent: NotificationEvent | null;
  error: string | null;
  isConnected: boolean;
}

/**
 * Hook para conectar ao SSE Service e receber eventos em tempo real
 *
 * Este hook NÃO cria uma nova conexão EventSource, apenas se conecta
 * ao serviço singleton que gerencia UMA conexão global para toda a aplicação.
 *
 * A conexão persiste através de:
 * - Hot Module Replacement (salvando arquivos)
 * - Navegação entre páginas
 * - Remontagem de componentes
 *
 * @param url - URL do endpoint SSE (ex: /api/notifications/stream)
 * @param enabled - Se false, não conecta
 *
 * @example
 * ```tsx
 * const { lastEvent, isConnected } = useSSE('/api/notifications/stream');
 *
 * useEffect(() => {
 *   if (lastEvent?.type === 'new-alert') {
 *     console.log('Novo alerta:', lastEvent.data);
 *   }
 * }, [lastEvent]);
 * ```
 */
export function useSSE(url: string, enabled = true): UseSSEReturn {
  const [status, setStatus] = useState<SSEStatus>('disconnected');
  const [lastEvent, setLastEvent] = useState<NotificationEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Verificar se SSE está habilitado via prop
    if (!enabled) {
      logger.debug('[useSSE] SSE desabilitado via prop enabled=false');
      return;
    }

    // Verificar se SSE está habilitado via variável de ambiente
    const useSSEEnabled = process.env.NEXT_PUBLIC_USE_SSE === 'true';
    if (!useSSEEnabled) {
      logger.warn('[useSSE] SSE desabilitado via NEXT_PUBLIC_USE_SSE');
      setStatus('disconnected');
      return;
    }

    logger.debug('[useSSE] 🎯 Conectando ao SSE Service...');

    // ═══════════════════════════════════════════════════════════
    // CONECTAR AO SERVIÇO (singleton - só conecta uma vez)
    // ═══════════════════════════════════════════════════════════
    sseService.connect(url);

    // ═══════════════════════════════════════════════════════════
    // REGISTRAR LISTENERS
    // ═══════════════════════════════════════════════════════════

    // Listener: mudança de status (connecting, connected, error, disconnected)
    const handleStatusChange = (newStatus: SSEStatus) => {
      logger.debug('[useSSE] 📊 Status mudou para:', newStatus);
      setStatus(newStatus);
      setError(null); // Limpar erro ao mudar status
    };

    // Listener: novo alerta
    const handleNewAlert = (eventData: unknown) => {
      const data = eventData as { data?: { id?: number; status?: number }; timestamp?: number };
      logger.debug('[useSSE] 🚨 Novo alerta recebido no hook:', {
        id: data.data?.id,
        status: data.data?.status,
      });

      setLastEvent({
        type: 'new-alert',
        timestamp: data.timestamp || Date.now(),
        data: data.data || eventData,
      });
    };

    // Listener: heartbeat (keep-alive)
    const handleHeartbeat = (eventData: unknown) => {
      const data = eventData as { data?: unknown; timestamp?: number };
      logger.debug('[useSSE] 💓 Heartbeat recebido');

      setLastEvent({
        type: 'heartbeat',
        timestamp: data.timestamp || Date.now(),
        data: data.data || eventData,
      });
    };

    // Listener: falha ao reconectar (após todas tentativas)
    const handleReconnectFailed = () => {
      logger.error('[useSSE] 🛑 Falha ao reconectar após todas tentativas');
      setError('Não foi possível reconectar ao servidor. Verifique sua conexão.');
      setStatus('error');
    };

    // ═══════════════════════════════════════════════════════════
    // ADICIONAR LISTENERS AO SERVIÇO
    // ═══════════════════════════════════════════════════════════

    sseService.on('status-change', handleStatusChange);
    sseService.on('new-alert', handleNewAlert);
    sseService.on('heartbeat', handleHeartbeat);
    sseService.on('reconnect-failed', handleReconnectFailed);

    // Atualizar status inicial
    setStatus(sseService.getStatus());

    logger.debug(
      '[useSSE] ✅ Listeners registrados. Total de listeners:',
      sseService.getListenerCount(),
    );

    // ═══════════════════════════════════════════════════════════
    // CLEANUP: REMOVER LISTENERS (NÃO DESCONECTAR!)
    // ═══════════════════════════════════════════════════════════

    return () => {
      logger.debug('[useSSE] 🧹 Removendo listeners do componente...');

      sseService.off('status-change', handleStatusChange);
      sseService.off('new-alert', handleNewAlert);
      sseService.off('heartbeat', handleHeartbeat);
      sseService.off('reconnect-failed', handleReconnectFailed);

      logger.debug(
        '[useSSE] ✅ Listeners removidos. Total restante:',
        sseService.getListenerCount(),
      );

      // ⚠️ IMPORTANTE: NÃO chamar sseService.disconnect() aqui!
      // A conexão deve persistir através de remontagens de componentes,
      // navegação entre páginas e hot reload.
      //
      // A conexão só deve ser fechada:
      // - No logout do usuário
      // - Ao fechar aba/navegador (automático)
    };
  }, [url, enabled]);

  return {
    status,
    lastEvent,
    error,
    isConnected: status === 'connected',
  };
}
