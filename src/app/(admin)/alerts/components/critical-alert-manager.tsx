'use client';

import { useEffect, useState } from 'react';
import { useSSE } from '~/hooks/useSSE';
import { AlertProps } from '~/interfaces/alerts';
import { logger } from '~/lib/logger';
import { CriticalAlertModal } from './critical-alert-modal';

/**
 * Componente que gerencia a abertura automática do modal de alertas críticos
 *
 * Conecta-se ao SSE Service (singleton) para receber notificações em tempo real.
 * Quando o Laravel notifica sobre um novo alerta com status = 1 (não verificado),
 * o modal é exibido automaticamente.
 *
 * A conexão SSE persiste através de:
 * - Hot reload (salvando arquivos)
 * - Navegação entre páginas
 * - Remontagem deste componente
 */
export const CriticalAlertManager = () => {
  const [criticalAlert, setCriticalAlert] = useState<AlertProps | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Conectar ao SSE Service e escutar eventos
  const { lastEvent, status, isConnected } = useSSE('/api/notifications/stream');

  // Processar eventos recebidos via SSE
  useEffect(() => {
    // Ignorar se não houver evento
    if (!lastEvent) {
      logger.debug('[CriticalAlertManager] 💤 Nenhum evento ainda');
      return;
    }

    // Processar apenas eventos de tipo "new-alert"
    if (lastEvent.type !== 'new-alert') {
      logger.debug('[CriticalAlertManager] ⏭️ Ignorando evento tipo:', lastEvent.type);
      return;
    }

    const newAlert = lastEvent.data as AlertProps;

    logger.info('[CriticalAlertManager] 📩 Processando novo alerta:', {
      id: newAlert.id,
      status: newAlert.status,
      timestamp: lastEvent.timestamp,
    });

    // Mostrar modal APENAS se status = 1 (não verificado)
    if (newAlert.status === 1) {
      logger.info('[CriticalAlertManager] ✅ Abrindo modal para alerta crítico ID:', newAlert.id);
      setCriticalAlert(newAlert);
      setModalOpen(true);
    } else {
      logger.debug(
        '[CriticalAlertManager] ⏭️ Alerta ignorado - status não é 1 (atual:',
        newAlert.status,
        ')',
      );
    }
  }, [lastEvent]);

  const handleClose = () => {
    logger.debug('[CriticalAlertManager] 🚪 Modal fechado pelo usuário');
    setModalOpen(false);
    setCriticalAlert(null);
  };

  return (
    <>
      {/* Indicador de status da conexão (apenas em desenvolvimento) */}
      {process.env.NODE_ENV === 'development' && !isConnected && (
        <div
          className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2"
          role="status"
          aria-live="polite"
        >
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
          <span className="text-sm font-medium">
            {status === 'connecting' && '🔄 Conectando ao servidor...'}
            {status === 'disconnected' && '❌ Desconectado'}
            {status === 'error' && '⚠️ Erro - Tentando reconectar...'}
          </span>
        </div>
      )}

      {/* Modal de alerta crítico */}
      <CriticalAlertModal alert={criticalAlert} open={modalOpen} onClose={handleClose} />
    </>
  );
};
