'use client';

import { useEffect, useState } from 'react';
import { sseService, SSEStatus } from '~/services/sse-service';

export interface NotificationEvent {
  type: string;
  timestamp: number;
  data: any;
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
      console.log('[useSSE] SSE desabilitado via prop enabled=false');
      return;
    }

    // Verificar se SSE está habilitado via variável de ambiente
    const useSSEEnabled = process.env.NEXT_PUBLIC_USE_SSE === 'true';
    if (!useSSEEnabled) {
      console.log('[useSSE] SSE desabilitado via NEXT_PUBLIC_USE_SSE');
      setStatus('disconnected');
      return;
    }

    console.log('[useSSE] 🎯 Conectando ao SSE Service...');

    // ═══════════════════════════════════════════════════════════
    // CONECTAR AO SERVIÇO (singleton - só conecta uma vez)
    // ═══════════════════════════════════════════════════════════
    sseService.connect(url);

    // ═══════════════════════════════════════════════════════════
    // REGISTRAR LISTENERS
    // ═══════════════════════════════════════════════════════════

    // Listener: mudança de status (connecting, connected, error, disconnected)
    const handleStatusChange = (newStatus: SSEStatus) => {
      console.log('[useSSE] 📊 Status mudou para:', newStatus);
      setStatus(newStatus);
      setError(null); // Limpar erro ao mudar status
    };

    // Listener: novo alerta
    const handleNewAlert = (eventData: any) => {
      console.log('[useSSE] 🚨 Novo alerta recebido no hook:', {
        id: eventData.data?.id,
        status: eventData.data?.status,
      });

      setLastEvent({
        type: 'new-alert',
        timestamp: eventData.timestamp || Date.now(),
        data: eventData.data || eventData,
      });
    };

    // Listener: heartbeat (keep-alive)
    const handleHeartbeat = (eventData: any) => {
      console.log('[useSSE] 💓 Heartbeat recebido');

      setLastEvent({
        type: 'heartbeat',
        timestamp: eventData.timestamp || Date.now(),
        data: eventData.data || eventData,
      });
    };

    // Listener: falha ao reconectar (após todas tentativas)
    const handleReconnectFailed = () => {
      console.error('[useSSE] 🛑 Falha ao reconectar após todas tentativas');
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

    console.log('[useSSE] ✅ Listeners registrados. Total de listeners:', sseService.getListenerCount());

    // ═══════════════════════════════════════════════════════════
    // CLEANUP: REMOVER LISTENERS (NÃO DESCONECTAR!)
    // ═══════════════════════════════════════════════════════════

    return () => {
      console.log('[useSSE] 🧹 Removendo listeners do componente...');

      sseService.off('status-change', handleStatusChange);
      sseService.off('new-alert', handleNewAlert);
      sseService.off('heartbeat', handleHeartbeat);
      sseService.off('reconnect-failed', handleReconnectFailed);

      console.log('[useSSE] ✅ Listeners removidos. Total restante:', sseService.getListenerCount());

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
